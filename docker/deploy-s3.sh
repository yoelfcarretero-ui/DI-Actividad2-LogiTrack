#!/bin/sh
# Despliega www/ (copiado en /site) como web estática en un bucket S3 de LocalStack.
set -eu

echo "▶ Endpoint AWS emulado: ${AWS_ENDPOINT_URL}  ·  bucket: ${BUCKET}"

aws s3 mb "s3://${BUCKET}" 2>/dev/null || echo "  (el bucket ya existía)"

aws s3 website "s3://${BUCKET}" --index-document index.html --error-document index.html

aws s3api put-bucket-policy --bucket "${BUCKET}" --policy "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [{
    \"Sid\": \"PublicRead\",
    \"Effect\": \"Allow\",
    \"Principal\": \"*\",
    \"Action\": \"s3:GetObject\",
    \"Resource\": \"arn:aws:s3:::${BUCKET}/*\"
  }]
}"

aws s3 sync /site "s3://${BUCKET}" --delete --only-show-errors

echo "▶ Objetos subidos: $(aws s3 ls "s3://${BUCKET}" --recursive | wc -l)"
echo "✔ Web publicada en: http://${BUCKET}.s3-website.localhost.localstack.cloud:4566/"
