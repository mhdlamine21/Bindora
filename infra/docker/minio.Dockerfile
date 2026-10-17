FROM alpine:3.20

# installation du binaire officiel minio directement depuis dl.min.io
# suite a la privatisation/suppression des depots publics sur docker hub et quay
RUN apk add --no-cache curl ca-certificates libc6-compat && \
    curl -fL -o /usr/local/bin/minio https://dl.min.io/server/minio/release/linux-amd64/minio && \
    chmod +x /usr/local/bin/minio && \
    mkdir -p /data

EXPOSE 9000 9001

VOLUME ["/data"]

ENTRYPOINT ["minio"]
CMD ["server", "/data", "--console-address", ":9001"]
