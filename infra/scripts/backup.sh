#!/usr/bin/env bash
set -euo pipefail

# script de sauvegarde quotidienne de bindora
# sauvegarde mysql et minio, retention 7 jours glissants
# Bonnes pratiques d'exploitation : stockage hors du VPS principal obligatoire
# a lancer via cron, voir docs/deployment/production-checklist.md

BACKUP_DIR="/var/backups/bindora"
DATE=$(date +%Y-%m-%d_%H-%M-%S)
RETENTION_DAYS=7

MYSQL_CONTAINER="bindora-mysql"
MYSQL_DATABASE="bindora"

MINIO_ALIAS="bindora-minio"
MINIO_BUCKETS=("bindora-media-private" "bindora-media-public")

mkdir -p "${BACKUP_DIR}/mysql" "${BACKUP_DIR}/minio"

echo "debut de la sauvegarde du ${DATE}"

# sauvegarde mysql sous forme de dump compresse
docker exec "${MYSQL_CONTAINER}" mysqldump \
    -u root -p"${MYSQL_ROOT_PASSWORD}" \
    --single-transaction --quick \
    "${MYSQL_DATABASE}" | gzip > "${BACKUP_DIR}/mysql/bindora_${DATE}.sql.gz"

if [ $? -ne 0 ]; then
    echo "echec de la sauvegarde mysql, arret du script"
    exit 1
fi

# sauvegarde des buckets minio via mc mirror
for bucket in "${MINIO_BUCKETS[@]}"; do
    mc mirror "${MINIO_ALIAS}/${bucket}" "${BACKUP_DIR}/minio/${bucket}_${DATE}"
done

# synchronisation vers un stockage externe au vps
# a completer avec les identifiants du stockage externe choisi
# rclone sync "${BACKUP_DIR}" remote:bindora-backups

# nettoyage des sauvegardes de plus de RETENTION_DAYS jours
find "${BACKUP_DIR}/mysql" -type f -mtime +${RETENTION_DAYS} -delete
find "${BACKUP_DIR}/minio" -mindepth 1 -maxdepth 1 -mtime +${RETENTION_DAYS} -exec rm -rf {} \;

echo "sauvegarde terminee et anciennes sauvegardes nettoyees"
