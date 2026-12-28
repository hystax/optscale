{{- define "config.yml" -}}
skip_config_update: {{ .Values.skip_config_update }}
drop_tasks_db: {{ .Values.drop_tasks_db }}
databases:
  {{- range .Values.databases }}
  - {{ . | quote }}
  {{- end}}
# initial key-value pairs for etcd
# structure
#
#   branch:
#     key: value
#
# became /branch/key = value in etcd
# lists are handled with append=true, so
#
# list:
#   - value
#
# will look like
# /list/0000000022 = value
etcd:
  public_ip: {{ .Values.public_ip }}
  company_name: {{ .Values.company_name }}
  product_name: {{ .Values.product_name }}
  encryption_key: {{ .Values.encryption_key }}
  release: {{ .Values.release }}
  katara_scheduler_timeout: {{ .Values.katara_scheduler_timeout }}
  bumi_scheduler_timeout: {{ .Values.bumi_scheduler_timeout }}
  product_tracking_id: {{ .Values.product_tracking_id }}
  bumi_worker:
    max_retries: {{ .Values.bumi_worker.max_retries }}
    wait_timeout: {{ .Values.bumi_worker.wait_timeout }}
    task_timeout: {{ .Values.bumi_worker.task_timeout }}
    run_period: {{ .Values.bumi_worker.run_period }}
  optscale_service_emails:
    recipient: {{ .Values.optscale_service_emails.recipient }}
    enabled: {{ .Values.optscale_service_emails.enabled }}
  optscale_error_emails:
    recipient: {{ .Values.optscale_error_emails.recipient }}
    enabled: {{ .Values.optscale_error_emails.enabled }}
  skip_email_filters:
  {{- range $key, $value := .Values.skip_email_filters }}
    {{ $key }}:
    {{- range $inKey, $inValue := $value }}
      {{ $inKey | quote }}: {{ $inValue | quote }}
    {{- end }}
  {{- end }}
  google_calendar_service:
    enabled: {{ .Values.google_calendar_service.enabled }}
    access_key:
    {{- range $key, $value := .Values.google_calendar_service.access_key }}
        {{ $key }}: {{ $value | quote }}
    {{- end }}
  domains_blacklists:
    marketing:
      {{- range .Values.domains_blacklists.marketing }}
        - {{ . | quote }}
      {{- end}}
    new_employee_email:
      {{- range .Values.domains_blacklists.new_employee_email }}
        - {{ . | quote }}
      {{- end}}
    registration:
      {{- range .Values.domains_blacklists.registration }}
        - {{ . | quote }}
      {{- end}}
    failed_import_email:
      {{- range .Values.domains_blacklists.failed_import_email }}
        - {{ . | quote }}
      {{- end}}
  domains_whitelists:
    new_employee_email:
      {{- range .Values.domains_whitelists.new_employee_email }}
        - {{ . | quote }}
      {{- end}}
    registration:
      {{- range .Values.domains_whitelists.registration }}
        - {{ . | quote }}
      {{- end}}
    failed_import_email:
      {{- range .Values.domains_whitelists.failed_import_email }}
        - {{ . | quote }}
      {{- end}}
  secret:
    cluster: {{ .Values.secrets.cluster }}
    agent: {{ .Values.secrets.agent }}
  images_source:
    host: {{ .Values.docker_registry }}
    tag: {{ .Values.docker_tag }}
  restapi:
    invite_expiration_days: {{ .Values.invite_expiration_days }}
    host: {{ .Values.rest_api.service.name }}
    port: {{ .Values.rest_api.service.externalPort }}
    demo:
      multiplier: {{ .Values.demo.multiplier }}
    report_imports:
      not_processed_threshold_secs: {{ .Values.import_reports.not_processed_threshold_secs }}
      message_expiration_secs: {{ .Values.import_reports.message_expiration_secs }}
    opentelemetry:
      enable_asyncio: true
      enable_threading: true
      enable_tornado: true
      enable_urllib3: true
      enable_requests: true
      enable_sqlalchemy: true
      enable_mongo: true
      enable_kombu: true
      enable_clickhouse: true
  auth:
    host: {{ .Values.auth.service.name }}
    port: {{ .Values.auth.service.externalPort }}
    opentelemetry:
      enable_asyncio: true
      enable_threading: true
      enable_tornado: true
      enable_urllib3: true
      enable_requests: true
      enable_sqlalchemy: true
  katara:
    host: {{ .Values.katara_service.service.name }}
    port: {{ .Values.katara_service.service.externalPort }}
  herald:
    host: {{ .Values.herald.service.name }}
    port: {{ .Values.herald.service.externalPort }}
  keeper:
    host: {{ .Values.keeper.service.name }}
    port: {{ .Values.keeper.service.externalPort }}
  insider:
    host: {{ .Values.insider_api.service.name }}
    port: {{ .Values.insider_api.service.externalPort }}
  slacker:
    host: {{ .Values.slacker.service.name }}
    port: {{ .Values.slacker.service.externalPort }}
  jirabus:
    host: {{ .Values.jira_bus.service.name }}
    port: {{ .Values.jira_bus.service.externalPort }}
  metroculus:
    host: {{ .Values.metroculus_api.service.name }}
    port: {{ .Values.metroculus_api.service.externalPort }}
  thanos_query:
    host: {{ .Values.thanos_query.service.name }}
    port: {{ .Values.thanos_query.service.httpExternalPort }}
  thanos_receive:
    host: {{ .Values.thanos_receive.service.name }}
    port: {{ .Values.thanos_receive.service.remoteWriteExternalPort }}
    path: {{ .Values.thanos_receive.remoteWritePath }}
  authdb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: auth-db
  heralddb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: herald
  restdb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: my-db
    port: {{ .Values.mariadb.service.externalPort }}
  kataradb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: katara
  slackerdb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: slacker
    port: {{ .Values.mariadb.service.externalPort }}
  jirabusdb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: jira-bus
    port: {{ .Values.mariadb.service.externalPort }}
  subspectordb:
    host: {{ .Values.mariadb.service.name }}
    user: {{ .Values.mariadb.credentials.username }}
    password: {{ .Values.mariadb.credentials.password }}
    db: subspector
    port: {{ .Values.mariadb.service.externalPort }}
  mongo:
  {{ if .Values.mongo.url }}
    url: {{ .Values.mongo.url }}
  {{ else }}
    url: mongodb://{{ .Values.mongo.credentials.username }}:{{ .Values.mongo.credentials.password }}@{{ .Values.mongo.service.host }}:{{ .Values.mongo.service.externalPort }}
  {{ end }}
    database: keeper
  influxdb:
    host: {{ .Values.influxdb.service.name }}
    port: {{ .Values.influxdb.service.externalPort }}
    user:
    pass:
    database: metrics
  rabbit:
    user: {{ .Values.rabbitmq.credentials.username }}
    pass: {{ .Values.rabbitmq.credentials.password }}
    host: {{ .Values.rabbitmq.service.name }}
    port: {{ .Values.rabbitmq.service.externalPort }}
  minio:
    host: {{ .Values.minio.service.name }}
    port: {{ .Values.minio.service.externalPort }}
    access: {{ .Values.minio.credentials.access }}
    secret: {{ .Values.minio.credentials.secret }}
  clickhouse:
    host: {{ .Values.clickhouse.service.host }}
    port: {{ .Values.clickhouse.service.httpPort }}
    user: {{ .Values.clickhouse.db.user }}
    password: {{ .Values.clickhouse.db.password }}
    db: {{ .Values.clickhouse.db.name }}
  cleanmongodb:
    chunk_size: {{ .Values.cleanmongodb.chunk_size }}
    rows_limit: {{ .Values.cleanmongodb.rows_limit }}
    archive_enable: {{ .Values.cleanmongodb.archive_enable }}
    file_max_rows: {{ .Values.cleanmongodb.file_max_rows }}
  disable_email_verification: {{ .Values.disable_email_verification }}
  force_aws_edp_strip: {{ .Values.force_aws_edp_strip }}
  encryption_salt: {{ .Values.encryption_salt }}
  encryption_salt_auth: {{ .Values.encryption_salt_auth }}
{{ if .Values.zohocrm.regapp }}
  zohocrm:
    regapp_email: {{ .Values.zohocrm.regapp.email }}
    regapp_client_id: {{ .Values.zohocrm.regapp.client_id }}
    regapp_client_secret: {{ .Values.zohocrm.regapp.client_secret }}
    regapp_refresh_token: {{ .Values.zohocrm.regapp.refresh_token }}
    regapp_redirect_uri: {{ .Values.zohocrm.regapp.redirect_uri }}
{{ end }}
  certificates:
    {{- range $key, $val := .Values.certificates }}
    {{ $key }}: {{ $val | quote }}
    {{- end}}
{{ if .Values.logstash_host }}
  logstash_host: {{ .Values.logstash_host }}
{{ end }}
  logstash_port: {{ .Values.logstash_port }}
  events_queue: {{ .Values.events_queue }}
  resources_discovery_cache_time: {{ .Values.resources_discovery_cache_time }}
  overlay_list: {{ .Values.overlay_list }}
  token_expiration: {{ .Values.token_expiration }}
  users_dataset_generator:
    enable: {{ .Values.users_dataset_generator.enable }}
    bucket: {{ .Values.users_dataset_generator.bucket }}
    s3_path: {{ .Values.users_dataset_generator.s3_path }}
    filename: {{ .Values.users_dataset_generator.filename }}
    aws_access_key_id: {{ .Values.users_dataset_generator.aws_access_key_id }}
    aws_secret_access_key: {{ .Values.users_dataset_generator.aws_secret_access_key }}
  service_credentials:
{{ toYaml .Values.service_credentials | indent 4 }}
{{ if .Values.fake_cad_config }}
  fake_cad:
    config:
{{ toYaml .Values.fake_cad_config | indent 6 }}
{{ end }}
  smtp:
    server: {{ .Values.smtp.server }}
    email: {{ .Values.smtp.email }}
    login: {{ .Values.smtp.login }}
    port: {{ .Values.smtp.port }}
    password: {{ .Values.smtp.password }}
    protocol: {{ .Values.smtp.protocol }}
  katara_worker:
    task_timeout: {{ .Values.katara_worker.task_timeout }}
  resource_discovery_settings:
    discover_size: {{ .Values.resource_discovery_settings.discover_size }}
    timeout: {{ .Values.resource_discovery_settings.timeout }}
    writing_timeout: {{ .Values.resource_discovery_settings.writing_timeout }}
    observe_timeout: {{ .Values.resource_discovery_settings.observe_timeout }}
    concurrency: {{ .Values.resource_discovery_settings.concurrency }}
    max_stall_seconds: {{ .Values.resource_discovery_settings.max_stall_seconds }}
    debug: {{ .Values.resource_discovery_settings.debug }}
  bi_settings:
    exporter_run_period: {{ .Values.bi_settings.exporter_run_period }}
    encryption_key: {{ .Values.bi_settings.encryption_key }}
    task_wait_timeout: {{ .Values.bi_settings.task_wait_timeout }}
  failed_imports_dataset_generator:
    enable: {{ .Values.failed_imports_dataset_generator.enable }}
    bucket: {{ .Values.failed_imports_dataset_generator.bucket }}
    s3_path: {{ .Values.failed_imports_dataset_generator.s3_path }}
    filename: {{ .Values.failed_imports_dataset_generator.filename }}
    aws_access_key_id: {{ .Values.failed_imports_dataset_generator.aws_access_key_id }}
    aws_secret_access_key: {{ .Values.failed_imports_dataset_generator.aws_secret_access_key }}
  subspector:
    host: {{ .Values.subspector.service.name }}
    port: {{ .Values.subspector.service.externalPort }}
  password_strength_settings:
    min_length: {{ .Values.password_strength_settings.min_length }}
    min_lowercase: {{ .Values.password_strength_settings.min_lowercase }}
    min_uppercase: {{ .Values.password_strength_settings.min_uppercase }}
    min_digits: {{ .Values.password_strength_settings.min_digits }}
    min_special_chars: {{ .Values.password_strength_settings.min_special_chars }}
  demo_org_cleanup:
    demo_org_lifetime_hrs: {{ .Values.demo_org_cleanup.demo_org_lifetime_hrs }}
  diworker:
    max_report_imports_workers: {{ .Values.import_reports.max_workers }}
    csv_rewrite_days: {{ .Values.import_reports.csv_rewrite_days }}
    opentelemetry:
      enable_threading: true
      enable_urllib3: true
      enable_requests: true
      enable_kombu: true
      enable_clickhouse: true
  exchange_rates:
    {{- range $currency, $rate := .Values.exchange_rates }}
      {{ $currency }}: {{ $rate }}
    {{- end }}
  stripe:
    api_key: {{ .Values.stripe.api_key }}
    webhook_secret: {{ .Values.stripe.webhook_secret }}
    enabled: {{ .Values.stripe.enabled }}
  opentelemetry:
    enabled: {{ .Values.opentelemetry.enabled }}
    {{- if .Values.opentelemetry.enabled }}
    exporter:
      type: {{ .Values.opentelemetry.exporter.type }}
      {{- if or (eq .Values.opentelemetry.exporter.type "otlp") (eq .Values.opentelemetry.exporter.type "azure_monitor") }}
      connection_string: {{ .Values.opentelemetry.exporter.connection_string }}
      {{- end }}
    {{- end }}
{{- end }}
