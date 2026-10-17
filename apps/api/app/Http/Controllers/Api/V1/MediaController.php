<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Media\StoreMediaRequest;
use App\Http\Resources\MediaAssetResource;
use App\Models\MediaAsset;
use App\Support\Media\FileTypeValidator;
use App\Support\Media\MediaScanner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaController extends Controller
{
    public function __construct(
        private readonly FileTypeValidator $fileTypeValidator,
        private readonly MediaScanner $scanner
    ) {
    }

    // bibliotheque avec recherche et filtres, exigence explicite du document
    public function index(Request $request): JsonResponse
    {
        $this->authorize("viewAny", MediaAsset::class);

        $query = MediaAsset::query()->with("uploader");

        if ($request->filled("search")) {
            $query->where("original_filename", "like", "%" . $request->string("search") . "%");
        }

        if ($request->filled("mime_type")) {
            $query->where("mime_type", $request->string("mime_type"));
        }

        $assets = $query->orderByDesc("created_at")->paginate(24);

        return response()->json([
            "data" => MediaAssetResource::collection($assets),
            "meta" => ["current_page" => $assets->currentPage(), "total" => $assets->total()],
        ]);
    }

    // chaine de securite complete, dans l ordre exact defini en revue
    // securite, chaque etape peut rejeter le fichier avant la suivante
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $uploadedFile = $request->file("file");
        $temporaryPath = $uploadedFile->getRealPath();

        // etape 1 et 2 deja faites par le form request (whitelist extension
        // + taille) mais on revalide le vrai type mime ici, jamais confiance
        // au content-type envoye par le navigateur
        $realMimeType = $this->fileTypeValidator->detectRealMimeType($temporaryPath);

        if ($realMimeType === null || ! $this->fileTypeValidator->isAllowedMimeType($realMimeType)) {
            return response()->json([
                "message" => "Le contenu reel de ce fichier ne correspond a aucun type autorise.",
            ], 422);
        }

        $originalExtension = strtolower($uploadedFile->getClientOriginalExtension());

        if (! $this->fileTypeValidator->extensionMatchesMimeType($originalExtension, $realMimeType)) {
            return response()->json([
                "message" => "L extension du fichier ne correspond pas a son contenu reel.",
            ], 422);
        }

        // etape prealable a la v2 : seam antivirus, toujours vrai au mvp
        if (! $this->scanner->isSafe($temporaryPath)) {
            return response()->json(["message" => "Ce fichier a ete refuse par le controle de securite."], 422);
        }

        // etape 3 : nom de fichier genere cote serveur, jamais le nom
        // original du navigateur, exigence securite explicite
        $generatedFilename = (string) Str::ulid() . "." . $this->fileTypeValidator->extensionForMimeType($realMimeType);
        $diskPath = "media/" . date("Y/m") . "/" . $generatedFilename;

        $visibility = $request->input("visibility", "private");

        // etape 4 : stockage sur le disque prive par defaut, ou public
        // uniquement si explicitement demande et alt_text deja valide
        $disk = $visibility === "public" ? "minio_public" : "minio";
        Storage::disk($disk)->put($diskPath, file_get_contents($temporaryPath));

        $media = MediaAsset::create([
            "uploader_id" => $request->user()->id,
            "disk_path" => $diskPath,
            "disk" => $disk,
            "original_filename" => $uploadedFile->getClientOriginalName(),
            "mime_type" => $realMimeType,
            "size_bytes" => $uploadedFile->getSize(),
            "alt_text" => $request->input("alt_text"),
            "visibility" => $visibility,
        ]);

        return response()->json([
            "message" => "Fichier televerse avec succes.",
            "data" => new MediaAssetResource($media),
        ], 201);
    }

    public function destroy(MediaAsset $media): JsonResponse
    {
        $this->authorize("delete", $media);

        // soft delete, jamais de suppression definitive non confirmee
        // pour les contenus sensibles, exigence explicite du document
        $media->delete();

        return response()->json(["message" => "Media supprime."]);
    }
}
