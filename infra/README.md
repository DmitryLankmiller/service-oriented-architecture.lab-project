# Infrastracture

## Базовая архитектура

- k3s (k3d)
- Micronaut

## Лог работы

```sh
# Создания k3s-класетар в Docker:
$ k3d cluster create soa --servers 1 --agents 0 --k3s-arg '--disable=traefik@server:0'

# Проверка запуска
$ kubectl get node
NAME               STATUS   ROLES           AGE   VERSION
k3d-soa-server-0   Ready    control-plane   29m   v1.35.5+k3s1

# Создание тестового деплоймента
$ kubectl create deployment hello --image=nginx:stable
$ kubectl get pods
NAME                   READY   STATUS    RESTARTS   AGE
hello-ff696d76-lpww9   1/1     Running   0          17s

# Проброс портов с деплоймента
$ kubectl port-forward deployment/hello 8080:80
Forwarding from 127.0.0.1:8080 -> 80
Forwarding from [::1]:8080 -> 80

# Создание секрета для keystore
$ kubectl --context k3d-soa create secret generic flat-service-tls \
  --from-file=flat-service.p12=./flat-service.p12 \
  --from-file=TLS_KEYSTORE_PASSWORD=./tls.pswd.env
secret/flat-service-tls created

# Создание секрета для postgres
$ kubectl --context k3d-soa create secret generic postgres-credentials \
  --from-env-file=./postgres.env
secret/postgres-credentials created

# Импорт образа flat-service в кластер
$ k3d image import flat-service:latest -c soa
INFO[0000] Importing image(s) into cluster 'soa'
INFO[0000] Starting new tools node...
INFO[0000] Starting node 'k3d-soa-tools'
INFO[0001] Saving 1 image(s) from runtime...
INFO[0011] Importing images into nodes...
INFO[0011] Importing images from tarball '/k3d/images/k3d-soa-images-20261204080647.tar' into node 'k3d-soa-server-0'...
INFO[0025] Removing the tarball(s) from image volume...
INFO[0026] Removing k3d-tools node...
INFO[0027] Successfully imported image(s)
INFO[0027] Successfully imported 1 image(s) into 1 cluster(s)

# Деплой postgres и flat-service
$ kubectl --context k3d-soa apply \
  -f infra/k3s/postgres.yaml \
  -f infra/k3s/flat-service.yaml
deployment.apps/postgres created
service/postgres created
deployment.apps/flat-service created

# Проброс портов для проверки работы flat-service по HTTPS
$ kubectl --context k3d-soa port-forward deployment/flat-service 8444:8444
Forwarding from 127.0.0.1:8444 -> 8444
Forwarding from [::1]:8444 -> 8444

# Проверка работы flat-service
$ curl -i --cacert ./flat-service.crt https://localhost:8444/api/flats
HTTP/1.1 200 OK
date: Fri, 4 Dec 2026 05:15:02 GMT
Content-Type: application/xml
content-length: 8

<flats/>%

# Создание секретов для agency-service:
kubectl --context k3d-soa create secret generic agency-service-tls \
  --from-file=agency-service.p12=./agency-service.p12 \
  --from-file=TLS_KEYSTORE_PASSWORD=./agency-keystore.password

kubectl --context k3d-soa create secret generic agency-service-truststore \
  --from-file=agency-truststore.p12=./agency-truststore.p12 \
  --from-file=TLS_TRUSTSTORE_PASSWORD=./agency-truststore.password

# Импорт образа angency-service и его запуск
k3d image import agency-service:latest -c soa
kubectl --context k3d-soa apply -f infra/k3s/agency-service.yaml

# Проброс портов
kubectl --context k3d-soa -n haproxy-controller \
  port-forward deployment/haproxy-kubernetes-ingress 9443:8443 19024:1024

# Запуск нагрузки
SSL_CERT_FILE=ingress.crt k6 run k6/agency.js

# Проверка во время нагрузки
kubectl --context k3d-soa get pods -l soa-component=agency -w
kubectl --context k3d-soa describe pods -l app=agency-weak

```
