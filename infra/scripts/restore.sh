#!/usr/bin/env bash
set -euo pipefail

# Script de restauration de secours (Disaster Recovery) - Bindora CMS
# Permet de restaurer un dump MySQL et les médias MinIO à partir d'une sauvegarde
#
# Usage :
#   ./infra/scripts/restore.sh /var/backups/bindora/mysql/bindora_2026-10-30.sql.gz [repertoire_minio_optionnel]

if [ $# -lt 1 ]; then
    echo "Usage: $0 <chemin_vers_le_dump_sql_gz> [chemin_vers_dossier_minio]"
    echo "Exemple: $0 /var/backups/bindora/mysql/bindora_2026-10-30_12-00-00.sql.gz"
    exit 1
fi

DUMP_FILE="$1"
MINIO_RESTORE_DIR="${2:-}"

MYSQL_CONTAINER="${MYSQL_CONTAINER:-bindora-mysql}"
MYSQL_DATABASE="${MYSQL_DATABASE:-bindora}"
MYSQL_USER="${MYSQL_USER:-root}"
MYSQL_PASSWORD="${MYSQL_ROOT_PASSWORD:-changeme_local_only}"

if [ ! -f "${DUMP_FILE}" ]; then
    echo "Erreur: Le fichier de sauvegarde ${DUMP_FILE} est introuvable."
    exit 1
fi

echo "=========================================================="
echo "⚠️  ATTENTION : Restauration de la base de données Bindora"
echo "Base cible : ${MYSQL_DATABASE} sur conteneur ${MYSQL_CONTAINER}"
echo "Fichier    : ${DUMP_FILE}"
echo "=========================================================="

read -p "Êtes-vous certain de vouloir écraser la base actuelle ? (o/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Oo]$ ]]; then
    echo "Restauration annulée par l'administrateur."
    exit 0
fi

echo "1. Décompression et injection du dump SQL..."
gunzip < "${DUMP_FILE}" | docker exec -i "${MYSQL_CONTAINER}" mysql \
    -u "${MYSQL_USER}" -p"${MYSQL_PASSWORD}" \
    "${MYSQL_DATABASE}"

echo "✅ Base de données MySQL restaurée avec succès."

# 2. Restauration optionnelle des médias MinIO
if [ -n "${MINIO_RESTORE_DIR}" ] && [ -d "${MINIO_RESTORE_DIR}" ]; then
    echo "2. Restauration des médias MinIO depuis ${MINIO_RESTORE_DIR}..."
    MINIO_ALIAS="bindora-minio"
    for bucket_dir in "${MINIO_RESTORE_DIR}"/*; do
        if [ -d "${bucket_dir}" ]; then
            bucket_name=$(basename "${bucket_dir}" | cut -d'_' -f1)
            echo "   -> Restauration du bucket ${bucket_name}..."
            mc mirror "${bucket_dir}" "${MINIO_ALIAS}/${bucket_name}"
        fi
    done
    echo "✅ Médias MinIO restaurés avec succès."
fi

echo "3. Vidage du cache applicatif Laravel..."
docker exec "${MYSQL_CONTAINER/mysql/api}" php artisan cache:clear || true
docker exec "${MYSQL_CONTAINER/mysql/api}" php artisan config:clear || true

echo "=========================================================="
echo "🎉 Restauration terminée avec succès !"
echo "=========================================================="
