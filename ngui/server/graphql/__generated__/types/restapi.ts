import { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from "graphql";
import { ContextValue } from "../../../server";
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  JSONObject: { input: Record<string, unknown>; output: Record<string, unknown> };
};

export type AlibabaConfig = {
  __typename?: "AlibabaConfig";
  access_key_id?: Maybe<Scalars["String"]["output"]>;
};

export type AlibabaConfigInput = {
  access_key_id: Scalars["String"]["input"];
  secret_access_key: Scalars["String"]["input"];
};

export type AlibabaDataSource = DataSourceInterface & {
  __typename?: "AlibabaDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<AlibabaConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type AvailableFiltersParams = {
  active?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  cloud_account_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  constraint_violated?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  end_date: Scalars["Int"]["input"];
  first_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  first_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  k8s_namespace?: InputMaybe<Array<Scalars["String"]["input"]>>;
  k8s_node?: InputMaybe<Array<Scalars["String"]["input"]>>;
  k8s_service?: InputMaybe<Array<Scalars["String"]["input"]>>;
  last_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  last_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  meta?: InputMaybe<Array<Scalars["String"]["input"]>>;
  owner_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  pool_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  recommendations?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  region?: InputMaybe<Array<Scalars["String"]["input"]>>;
  resource_type?: InputMaybe<Array<Scalars["String"]["input"]>>;
  service_name?: InputMaybe<Array<Scalars["String"]["input"]>>;
  start_date: Scalars["Int"]["input"];
  tag?: InputMaybe<Array<Scalars["String"]["input"]>>;
  traffic_from?: InputMaybe<Array<Scalars["String"]["input"]>>;
  traffic_to?: InputMaybe<Array<Scalars["String"]["input"]>>;
  without_tag?: InputMaybe<Array<Scalars["String"]["input"]>>;
};

export type AwsAssumedRoleConfigInput = {
  assume_role_account_id: Scalars["String"]["input"];
  assume_role_external_id?: InputMaybe<Scalars["String"]["input"]>;
  assume_role_name: Scalars["String"]["input"];
  bucket_name?: InputMaybe<Scalars["String"]["input"]>;
  bucket_prefix?: InputMaybe<Scalars["String"]["input"]>;
  config_scheme?: InputMaybe<Scalars["String"]["input"]>;
  cur_version?: InputMaybe<Scalars["Int"]["input"]>;
  excluded_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  included_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  linked?: InputMaybe<Scalars["Boolean"]["input"]>;
  region_name?: InputMaybe<Scalars["String"]["input"]>;
  report_name?: InputMaybe<Scalars["String"]["input"]>;
  use_edp_discount?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type AwsConfig = {
  __typename?: "AwsConfig";
  access_key_id?: Maybe<Scalars["String"]["output"]>;
  assume_role_account_id?: Maybe<Scalars["String"]["output"]>;
  assume_role_external_id?: Maybe<Scalars["String"]["output"]>;
  assume_role_name?: Maybe<Scalars["String"]["output"]>;
  bucket_name?: Maybe<Scalars["String"]["output"]>;
  bucket_prefix?: Maybe<Scalars["String"]["output"]>;
  config_scheme?: Maybe<Scalars["String"]["output"]>;
  cur_version?: Maybe<Scalars["Int"]["output"]>;
  excluded_regions?: Maybe<Array<Scalars["String"]["output"]>>;
  included_regions?: Maybe<Array<Scalars["String"]["output"]>>;
  linked?: Maybe<Scalars["Boolean"]["output"]>;
  region_name?: Maybe<Scalars["String"]["output"]>;
  report_name?: Maybe<Scalars["String"]["output"]>;
  use_edp_discount?: Maybe<Scalars["Boolean"]["output"]>;
};

export type AwsDataSource = DataSourceInterface & {
  __typename?: "AwsDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<AwsConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_import_source_account_id?: Maybe<Scalars["String"]["output"]>;
  last_import_source_id?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type AwsLinkedConfigInput = {
  access_key_id: Scalars["String"]["input"];
  excluded_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  included_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  linked: Scalars["Boolean"]["input"];
  secret_access_key: Scalars["String"]["input"];
};

export type AwsRootConfigInput = {
  access_key_id: Scalars["String"]["input"];
  bucket_name?: InputMaybe<Scalars["String"]["input"]>;
  bucket_prefix?: InputMaybe<Scalars["String"]["input"]>;
  config_scheme?: InputMaybe<Scalars["String"]["input"]>;
  cur_version?: InputMaybe<Scalars["Int"]["input"]>;
  excluded_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  included_regions?: InputMaybe<Array<Scalars["String"]["input"]>>;
  region_name?: InputMaybe<Scalars["String"]["input"]>;
  report_name?: InputMaybe<Scalars["String"]["input"]>;
  secret_access_key: Scalars["String"]["input"];
  use_edp_discount?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type AzureSubscriptionConfig = {
  __typename?: "AzureSubscriptionConfig";
  client_id?: Maybe<Scalars["String"]["output"]>;
  container?: Maybe<Scalars["String"]["output"]>;
  directory?: Maybe<Scalars["String"]["output"]>;
  expense_import_scheme?: Maybe<Scalars["String"]["output"]>;
  export_name?: Maybe<Scalars["String"]["output"]>;
  subscription_id?: Maybe<Scalars["String"]["output"]>;
  tenant?: Maybe<Scalars["String"]["output"]>;
};

export type AzureSubscriptionConfigInput = {
  client_id: Scalars["String"]["input"];
  container?: InputMaybe<Scalars["String"]["input"]>;
  directory?: InputMaybe<Scalars["String"]["input"]>;
  export_name?: InputMaybe<Scalars["String"]["input"]>;
  sa_connection_string?: InputMaybe<Scalars["String"]["input"]>;
  secret: Scalars["String"]["input"];
  subscription_id: Scalars["String"]["input"];
  tenant: Scalars["String"]["input"];
};

export type AzureSubscriptionDataSource = DataSourceInterface & {
  __typename?: "AzureSubscriptionDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<AzureSubscriptionConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type AzureTenantConfig = {
  __typename?: "AzureTenantConfig";
  client_id?: Maybe<Scalars["String"]["output"]>;
  tenant?: Maybe<Scalars["String"]["output"]>;
};

export type AzureTenantConfigInput = {
  client_id: Scalars["String"]["input"];
  secret: Scalars["String"]["input"];
  tenant: Scalars["String"]["input"];
};

export type AzureTenantDataSource = DataSourceInterface & {
  __typename?: "AzureTenantDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<AzureTenantConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type BillingSubscription = {
  __typename?: "BillingSubscription";
  cancel_at_period_end: Scalars["Boolean"]["output"];
  end_date: Scalars["Int"]["output"];
  grace_period_start: Scalars["Int"]["output"];
  id: Scalars["ID"]["output"];
  plan: BillingSubscriptionPlan;
  quantity: Scalars["Int"]["output"];
  status: BillingSubscriptionStatus;
  stripe_status?: Maybe<Scalars["String"]["output"]>;
  trial_used: Scalars["Boolean"]["output"];
};

export type BillingSubscriptionPlan = {
  __typename?: "BillingSubscriptionPlan";
  created_at: Scalars["Int"]["output"];
  currency?: Maybe<Scalars["String"]["output"]>;
  customer_id?: Maybe<Scalars["ID"]["output"]>;
  default: Scalars["Boolean"]["output"];
  deleted_at: Scalars["Int"]["output"];
  grace_period_days: Scalars["Int"]["output"];
  id: Scalars["ID"]["output"];
  limits: Scalars["JSONObject"]["output"];
  name: Scalars["String"]["output"];
  price?: Maybe<Scalars["Float"]["output"]>;
  price_id?: Maybe<Scalars["ID"]["output"]>;
  qty_unit?: Maybe<QuantityUnit>;
  trial_days: Scalars["Int"]["output"];
};

export type BillingSubscriptionStatus = "active" | "limit_exceeded" | "suspended";

export type BreakdownBy =
  | "cloud_account_id"
  | "employee_id"
  | "k8s_namespace"
  | "k8s_node"
  | "k8s_service"
  | "pool_id"
  | "region"
  | "resource_type"
  | "service_name";

export type BreakdownParams = {
  active?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  breakdown_by: Scalars["String"]["input"];
  cloud_account_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  constraint_violated?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  end_date: Scalars["Int"]["input"];
  first_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  first_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  k8s_namespace?: InputMaybe<Array<Scalars["String"]["input"]>>;
  k8s_node?: InputMaybe<Array<Scalars["String"]["input"]>>;
  k8s_service?: InputMaybe<Array<Scalars["String"]["input"]>>;
  last_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  last_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  meta?: InputMaybe<Array<Scalars["String"]["input"]>>;
  owner_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  pool_id?: InputMaybe<Array<Scalars["String"]["input"]>>;
  recommendations?: InputMaybe<Array<Scalars["Boolean"]["input"]>>;
  region?: InputMaybe<Array<Scalars["String"]["input"]>>;
  resource_type?: InputMaybe<Array<Scalars["String"]["input"]>>;
  service_name?: InputMaybe<Array<Scalars["String"]["input"]>>;
  start_date: Scalars["Int"]["input"];
  tag?: InputMaybe<Array<Scalars["String"]["input"]>>;
  traffic_from?: InputMaybe<Array<Scalars["String"]["input"]>>;
  traffic_to?: InputMaybe<Array<Scalars["String"]["input"]>>;
  without_tag?: InputMaybe<Array<Scalars["String"]["input"]>>;
};

export type CleanExpensesParams = {
  active?: InputMaybe<Array<InputMaybe<Scalars["Boolean"]["input"]>>>;
  cloud_account_id?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  constraint_violated?: InputMaybe<Array<InputMaybe<Scalars["Boolean"]["input"]>>>;
  end_date: Scalars["Int"]["input"];
  first_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  first_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  format?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  k8s_namespace?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  k8s_node?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  k8s_service?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  last_seen_gte?: InputMaybe<Scalars["Int"]["input"]>;
  last_seen_lte?: InputMaybe<Scalars["Int"]["input"]>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  meta?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  owner_id?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  pool_id?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  recommendations?: InputMaybe<Array<InputMaybe<Scalars["Boolean"]["input"]>>>;
  region?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  resource_type?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  service_name?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  start_date: Scalars["Int"]["input"];
  tag?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  traffic_from?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  traffic_to?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  without_tag?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
};

export type CloudPoliciesParams = {
  bucket_name: Scalars["String"]["input"];
  cloud_type: Scalars["String"]["input"];
  external_id?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateDataSourceInput = {
  alibabaConfig?: InputMaybe<AlibabaConfigInput>;
  autoImport?: InputMaybe<Scalars["Boolean"]["input"]>;
  awsAssumedRoleConfig?: InputMaybe<AwsAssumedRoleConfigInput>;
  awsLinkedConfig?: InputMaybe<AwsLinkedConfigInput>;
  awsRootConfig?: InputMaybe<AwsRootConfigInput>;
  azureSubscriptionConfig?: InputMaybe<AzureSubscriptionConfigInput>;
  azureTenantConfig?: InputMaybe<AzureTenantConfigInput>;
  databricksConfig?: InputMaybe<DatabricksConfigInput>;
  focusConfig?: InputMaybe<FocusConfigInput>;
  gcpConfig?: InputMaybe<GcpConfigInput>;
  gcpTenantConfig?: InputMaybe<GcpTenantConfigInput>;
  k8sConfig?: InputMaybe<K8sConfigInput>;
  mapping?: InputMaybe<Scalars["JSONObject"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  nebiusConfig?: InputMaybe<NebiusConfigInput>;
  type?: InputMaybe<Scalars["String"]["input"]>;
};

export type CreateStripeCheckoutSessionInput = {
  plan_id: Scalars["ID"]["input"];
};

export type DataSourceDetails = {
  __typename?: "DataSourceDetails";
  cost: Scalars["Float"]["output"];
  discovery_infos?: Maybe<Array<Maybe<DataSourceDiscoveryInfos>>>;
  forecast: Scalars["Float"]["output"];
  last_month_cost?: Maybe<Scalars["Float"]["output"]>;
  resources: Scalars["Int"]["output"];
};

export type DataSourceDiscoveryInfos = {
  __typename?: "DataSourceDiscoveryInfos";
  cloud_account_id: Scalars["String"]["output"];
  created_at: Scalars["Int"]["output"];
  deleted_at: Scalars["Int"]["output"];
  enabled?: Maybe<Scalars["Boolean"]["output"]>;
  id: Scalars["String"]["output"];
  last_discovery_at: Scalars["Int"]["output"];
  last_error?: Maybe<Scalars["String"]["output"]>;
  last_error_at: Scalars["Int"]["output"];
  observe_time: Scalars["Int"]["output"];
  resource_type?: Maybe<Scalars["String"]["output"]>;
};

export type DataSourceInterface = {
  account_id?: Maybe<Scalars["String"]["output"]>;
  active?: Maybe<Scalars["Boolean"]["output"]>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id?: Maybe<Scalars["String"]["output"]>;
  last_getting_metric_attempt_at?: Maybe<Scalars["Int"]["output"]>;
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at?: Maybe<Scalars["Int"]["output"]>;
  last_import_at?: Maybe<Scalars["Int"]["output"]>;
  last_import_attempt_at?: Maybe<Scalars["Int"]["output"]>;
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type?: Maybe<DataSourceType>;
};

export type DataSourceRequestParams = {
  details?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type DataSourceType =
  | "alibaba_cnr"
  | "aws_cnr"
  | "azure_cnr"
  | "azure_tenant"
  | "databricks"
  | "environment"
  | "focus"
  | "gcp_cnr"
  | "gcp_tenant"
  | "kubernetes_cnr"
  | "nebius";

export type DatabricksConfig = {
  __typename?: "DatabricksConfig";
  account_id?: Maybe<Scalars["String"]["output"]>;
  client_id?: Maybe<Scalars["String"]["output"]>;
};

export type DatabricksConfigInput = {
  account_id: Scalars["String"]["input"];
  client_id: Scalars["String"]["input"];
  client_secret: Scalars["String"]["input"];
};

export type DatabricksDataSource = DataSourceInterface & {
  __typename?: "DatabricksDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<DatabricksConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type Employee = {
  __typename?: "Employee";
  id: Scalars["String"]["output"];
  jira_connected: Scalars["Boolean"]["output"];
  slack_connected: Scalars["Boolean"]["output"];
};

export type EmployeeEmail = {
  __typename?: "EmployeeEmail";
  available_by_role: Scalars["Boolean"]["output"];
  email_template: Scalars["String"]["output"];
  employee_id: Scalars["ID"]["output"];
  enabled: Scalars["Boolean"]["output"];
  id: Scalars["ID"]["output"];
};

export type EnvironmentDataSource = DataSourceInterface & {
  __typename?: "EnvironmentDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type ExpensesDailyBreakdown = {
  __typename?: "ExpensesDailyBreakdown";
  breakdown: Scalars["JSONObject"]["output"];
  breakdown_by: BreakdownBy;
  counts: Scalars["JSONObject"]["output"];
  previous_range_start: Scalars["Int"]["output"];
  previous_total: Scalars["Int"]["output"];
  start_date: Scalars["Int"]["output"];
  total: Scalars["Int"]["output"];
};

export type FocusConfig = {
  __typename?: "FocusConfig";
  bucket_name?: Maybe<Scalars["String"]["output"]>;
  bucket_prefix?: Maybe<Scalars["String"]["output"]>;
  credentials?: Maybe<FocusCredentials>;
  file_pattern?: Maybe<Scalars["String"]["output"]>;
  mapping?: Maybe<Scalars["JSONObject"]["output"]>;
  region_name?: Maybe<Scalars["String"]["output"]>;
  s3_endpoint?: Maybe<Scalars["String"]["output"]>;
};

export type FocusConfigInput = {
  bucket_name?: InputMaybe<Scalars["String"]["input"]>;
  bucket_prefix?: InputMaybe<Scalars["String"]["input"]>;
  credentials?: InputMaybe<FocusCredentialsInput>;
  file_pattern?: InputMaybe<Scalars["String"]["input"]>;
  region_name?: InputMaybe<Scalars["String"]["input"]>;
  s3_endpoint?: InputMaybe<Scalars["String"]["input"]>;
};

export type FocusCredentials = {
  __typename?: "FocusCredentials";
  access_key_id?: Maybe<Scalars["String"]["output"]>;
};

export type FocusCredentialsInput = {
  access_key_id: Scalars["String"]["input"];
  secret_access_key: Scalars["String"]["input"];
};

export type FocusDataSource = DataSourceInterface & {
  __typename?: "FocusDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<FocusConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type GcpBillingDataConfig = {
  __typename?: "GcpBillingDataConfig";
  dataset_name: Scalars["String"]["output"];
  project_id?: Maybe<Scalars["String"]["output"]>;
  table_name: Scalars["String"]["output"];
};

export type GcpBillingDataConfigInput = {
  dataset_name: Scalars["String"]["input"];
  project_id?: InputMaybe<Scalars["String"]["input"]>;
  table_name: Scalars["String"]["input"];
};

export type GcpConfig = {
  __typename?: "GcpConfig";
  billing_data?: Maybe<GcpBillingDataConfig>;
  pricing_data?: Maybe<GcpPricingDataConfig>;
};

export type GcpConfigInput = {
  billing_data: GcpBillingDataConfigInput;
  credentials: Scalars["JSONObject"]["input"];
  pricing_data?: InputMaybe<GcpPricingDataConfigInput>;
};

export type GcpDataSource = DataSourceInterface & {
  __typename?: "GcpDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<GcpConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type GcpPricingDataConfig = {
  __typename?: "GcpPricingDataConfig";
  dataset_name: Scalars["String"]["output"];
  project_id?: Maybe<Scalars["String"]["output"]>;
  table_name: Scalars["String"]["output"];
};

export type GcpPricingDataConfigInput = {
  dataset_name: Scalars["String"]["input"];
  project_id?: InputMaybe<Scalars["String"]["input"]>;
  table_name: Scalars["String"]["input"];
};

export type GcpTenantBillingDataConfig = {
  __typename?: "GcpTenantBillingDataConfig";
  dataset_name: Scalars["String"]["output"];
  project_id?: Maybe<Scalars["String"]["output"]>;
  table_name: Scalars["String"]["output"];
};

export type GcpTenantConfig = {
  __typename?: "GcpTenantConfig";
  billing_data?: Maybe<GcpTenantBillingDataConfig>;
  pricing_data?: Maybe<GcpTenantPricingDataConfig>;
};

export type GcpTenantConfigInput = {
  billing_data: GcpBillingDataConfigInput;
  credentials: Scalars["JSONObject"]["input"];
  pricing_data?: InputMaybe<GcpPricingDataConfigInput>;
};

export type GcpTenantDataSource = DataSourceInterface & {
  __typename?: "GcpTenantDataSource";
  account_id?: Maybe<Scalars["String"]["output"]>;
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<GcpTenantConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type GcpTenantPricingDataConfig = {
  __typename?: "GcpTenantPricingDataConfig";
  dataset_name: Scalars["String"]["output"];
  project_id?: Maybe<Scalars["String"]["output"]>;
  table_name: Scalars["String"]["output"];
};

export type GeminiDataPreparation = {
  __typename?: "GeminiDataPreparation";
  buckets: Scalars["String"]["output"];
  created_at?: Maybe<Scalars["Int"]["output"]>;
  deleted_at?: Maybe<Scalars["Int"]["output"]>;
  gemini_id: Scalars["ID"]["output"];
  id: Scalars["ID"]["output"];
  status: GeminiDataPreparationStatus;
  url?: Maybe<Scalars["String"]["output"]>;
  valid_until?: Maybe<Scalars["Int"]["output"]>;
};

export type GeminiDataPreparationStatus = "FAILED" | "QUEUED" | "RUNNING" | "SUCCESS";

export type Invitation = {
  __typename?: "Invitation";
  id: Scalars["String"]["output"];
  invite_assignments?: Maybe<Array<InvitationAssignment>>;
  organization: Scalars["String"]["output"];
  owner_email: Scalars["String"]["output"];
  owner_name: Scalars["String"]["output"];
};

export type InvitationAssignment = {
  __typename?: "InvitationAssignment";
  id: Scalars["String"]["output"];
  purpose: Scalars["String"]["output"];
  scope_id: Scalars["String"]["output"];
  scope_name: Scalars["String"]["output"];
  scope_type: Scalars["String"]["output"];
};

export type K8CostModelConfig = {
  __typename?: "K8CostModelConfig";
  cpu_hourly_cost: Scalars["Float"]["output"];
  memory_hourly_cost: Scalars["Float"]["output"];
};

export type K8sConfig = {
  __typename?: "K8sConfig";
  cost_model?: Maybe<K8CostModelConfig>;
  custom_price?: Maybe<Scalars["Boolean"]["output"]>;
  user?: Maybe<Scalars["String"]["output"]>;
};

export type K8sConfigInput = {
  cost_model?: InputMaybe<Scalars["JSONObject"]["input"]>;
  custom_price?: InputMaybe<Scalars["Boolean"]["input"]>;
  password: Scalars["String"]["input"];
  user: Scalars["String"]["input"];
};

export type K8sDataSource = DataSourceInterface & {
  __typename?: "K8sDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<K8sConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type MetaBreakdown = {
  __typename?: "MetaBreakdown";
  breakdown: Scalars["JSONObject"]["output"];
  end_date: Scalars["Int"]["output"];
  start_date: Scalars["Int"]["output"];
  totals: Scalars["JSONObject"]["output"];
};

export type Mutation = {
  __typename?: "Mutation";
  _empty?: Maybe<Scalars["String"]["output"]>;
  createDataSource?: Maybe<DataSourceInterface>;
  createOrganization?: Maybe<Organization>;
  createStripeBillingPortalSession?: Maybe<StripeSession>;
  createStripeCheckoutSession?: Maybe<StripeSession>;
  deleteDataSource?: Maybe<Scalars["String"]["output"]>;
  deleteOrganization?: Maybe<Scalars["String"]["output"]>;
  scheduleDataSourceReimport?: Maybe<Scalars["Boolean"]["output"]>;
  scheduleGeminiDataPreparation?: Maybe<ScheduleGeminiDataPreparation>;
  updateDataSource?: Maybe<DataSourceInterface>;
  updateEmployeeEmail?: Maybe<EmployeeEmail>;
  updateEmployeeEmails?: Maybe<Array<Maybe<EmployeeEmail>>>;
  updateInvitation?: Maybe<Scalars["String"]["output"]>;
  updateOrganization?: Maybe<Organization>;
  updateOrganizationPerspectives?: Maybe<Scalars["JSONObject"]["output"]>;
  updateOrganizationThemeSettings?: Maybe<Scalars["JSONObject"]["output"]>;
};

export type MutationCreateDataSourceArgs = {
  organizationId: Scalars["ID"]["input"];
  params: CreateDataSourceInput;
};

export type MutationCreateOrganizationArgs = {
  organizationName: Scalars["String"]["input"];
};

export type MutationCreateStripeBillingPortalSessionArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type MutationCreateStripeCheckoutSessionArgs = {
  organizationId: Scalars["ID"]["input"];
  params: CreateStripeCheckoutSessionInput;
};

export type MutationDeleteDataSourceArgs = {
  dataSourceId: Scalars["ID"]["input"];
};

export type MutationDeleteOrganizationArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type MutationScheduleDataSourceReimportArgs = {
  dataSourceId: Scalars["ID"]["input"];
  importFrom: Scalars["Int"]["input"];
};

export type MutationScheduleGeminiDataPreparationArgs = {
  buckets: Array<Scalars["String"]["input"]>;
  geminiId: Scalars["ID"]["input"];
};

export type MutationUpdateDataSourceArgs = {
  dataSourceId: Scalars["ID"]["input"];
  params: UpdateDataSourceInput;
};

export type MutationUpdateEmployeeEmailArgs = {
  employeeId: Scalars["ID"]["input"];
  params: UpdateEmployeeEmailInput;
};

export type MutationUpdateEmployeeEmailsArgs = {
  employeeId: Scalars["ID"]["input"];
  params: UpdateEmployeeEmailsInput;
};

export type MutationUpdateInvitationArgs = {
  action: Scalars["String"]["input"];
  invitationId: Scalars["String"]["input"];
};

export type MutationUpdateOrganizationArgs = {
  organizationId: Scalars["ID"]["input"];
  params: UpdateOrganizationInput;
};

export type MutationUpdateOrganizationPerspectivesArgs = {
  organizationId: Scalars["ID"]["input"];
  value: Scalars["JSONObject"]["input"];
};

export type MutationUpdateOrganizationThemeSettingsArgs = {
  organizationId: Scalars["ID"]["input"];
  value: Scalars["JSONObject"]["input"];
};

export type NebiusConfig = {
  __typename?: "NebiusConfig";
  access_key_id?: Maybe<Scalars["String"]["output"]>;
  bucket_name?: Maybe<Scalars["String"]["output"]>;
  bucket_prefix?: Maybe<Scalars["String"]["output"]>;
  cloud_name?: Maybe<Scalars["String"]["output"]>;
  key_id?: Maybe<Scalars["String"]["output"]>;
  service_account_id?: Maybe<Scalars["String"]["output"]>;
};

export type NebiusConfigInput = {
  access_key_id: Scalars["String"]["input"];
  bucket_name: Scalars["String"]["input"];
  bucket_prefix?: InputMaybe<Scalars["String"]["input"]>;
  cloud_name: Scalars["String"]["input"];
  key_id: Scalars["String"]["input"];
  private_key: Scalars["String"]["input"];
  secret_access_key: Scalars["String"]["input"];
  service_account_id: Scalars["String"]["input"];
};

export type NebiusDataSource = DataSourceInterface & {
  __typename?: "NebiusDataSource";
  account_id: Scalars["String"]["output"];
  active?: Maybe<Scalars["Boolean"]["output"]>;
  config?: Maybe<NebiusConfig>;
  created_at?: Maybe<Scalars["Int"]["output"]>;
  details?: Maybe<DataSourceDetails>;
  id: Scalars["String"]["output"];
  last_getting_metric_attempt_at: Scalars["Int"]["output"];
  last_getting_metric_attempt_error?: Maybe<Scalars["String"]["output"]>;
  last_getting_metrics_at: Scalars["Int"]["output"];
  last_import_at: Scalars["Int"]["output"];
  last_import_attempt_at: Scalars["Int"]["output"];
  last_import_attempt_error?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  parent_id?: Maybe<Scalars["String"]["output"]>;
  type: DataSourceType;
};

export type Organization = {
  __typename?: "Organization";
  currency: Scalars["String"]["output"];
  disabled: Scalars["Boolean"]["output"];
  id: Scalars["String"]["output"];
  is_demo: Scalars["Boolean"]["output"];
  name: Scalars["String"]["output"];
  pool_id: Scalars["String"]["output"];
};

export type OrganizationConstraint = {
  __typename?: "OrganizationConstraint";
  created_at: Scalars["Int"]["output"];
  definition: Scalars["JSONObject"]["output"];
  deleted_at: Scalars["Int"]["output"];
  filters: Scalars["JSONObject"]["output"];
  id: Scalars["ID"]["output"];
  last_run: Scalars["Int"]["output"];
  last_run_result: Scalars["JSONObject"]["output"];
  name: Scalars["String"]["output"];
  organization_id: Scalars["String"]["output"];
  type: OrganizationConstraintType;
};

export type OrganizationConstraintType =
  | "expense_anomaly"
  | "expiring_budget"
  | "recurring_budget"
  | "resource_count_anomaly"
  | "resource_quota"
  | "tagging_policy";

export type OrganizationLimitHit = {
  __typename?: "OrganizationLimitHit";
  constraint_id: Scalars["String"]["output"];
  constraint_limit: Scalars["Float"]["output"];
  created_at: Scalars["Int"]["output"];
  deleted_at: Scalars["Int"]["output"];
  id: Scalars["ID"]["output"];
  organization_id: Scalars["String"]["output"];
  run_result: Scalars["JSONObject"]["output"];
  value: Scalars["Float"]["output"];
};

export type OrganizationSummary = {
  __typename?: "OrganizationSummary";
  cleaned_at: Scalars["Int"]["output"];
  created_at: Scalars["Int"]["output"];
  currency: Scalars["String"]["output"];
  deleted_at: Scalars["Int"]["output"];
  disabled: Scalars["Boolean"]["output"];
  entities: OrganizationSummaryEntities;
  id: Scalars["ID"]["output"];
  is_demo: Scalars["Boolean"]["output"];
  name: Scalars["String"]["output"];
};

export type OrganizationSummaryEntities = {
  __typename?: "OrganizationSummaryEntities";
  cloud_accounts: Scalars["Int"]["output"];
  employees: Scalars["Int"]["output"];
  month_expenses: Scalars["JSONObject"]["output"];
};

export type OrganizationSummaryEntity = "cloud_accounts" | "employees" | "month_expenses";

export type OrganizationSummaryParams = {
  entity: Array<OrganizationSummaryEntity>;
};

export type QuantityUnit = "cloud_accounts" | "employees" | "month_expenses";

export type Query = {
  __typename?: "Query";
  _empty?: Maybe<Scalars["String"]["output"]>;
  availableFilters?: Maybe<Scalars["JSONObject"]["output"]>;
  billingSubscription: BillingSubscription;
  billingSubscriptionPlans: Array<BillingSubscriptionPlan>;
  cleanExpenses?: Maybe<Scalars["JSONObject"]["output"]>;
  cloudPolicies?: Maybe<Scalars["JSONObject"]["output"]>;
  currentEmployee?: Maybe<Employee>;
  dataSource?: Maybe<DataSourceInterface>;
  dataSources?: Maybe<Array<Maybe<DataSourceInterface>>>;
  employeeEmails?: Maybe<Array<Maybe<EmployeeEmail>>>;
  expensesDailyBreakdown?: Maybe<ExpensesDailyBreakdown>;
  geminiDataPreparation: GeminiDataPreparation;
  invitations?: Maybe<Array<Maybe<Invitation>>>;
  metaBreakdown?: Maybe<MetaBreakdown>;
  organizationConstraint?: Maybe<OrganizationConstraint>;
  organizationFeatures?: Maybe<Scalars["JSONObject"]["output"]>;
  organizationLimitHits?: Maybe<Array<OrganizationLimitHit>>;
  organizationPerspectives?: Maybe<Scalars["JSONObject"]["output"]>;
  organizationSummary: OrganizationSummary;
  organizationThemeSettings?: Maybe<Scalars["JSONObject"]["output"]>;
  organizations: Array<Organization>;
  relevantFlavors?: Maybe<Scalars["JSONObject"]["output"]>;
  resourceCountBreakdown?: Maybe<ResourceCountBreakdown>;
};

export type QueryAvailableFiltersArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<AvailableFiltersParams>;
};

export type QueryBillingSubscriptionArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryBillingSubscriptionPlansArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryCleanExpensesArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<CleanExpensesParams>;
};

export type QueryCloudPoliciesArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<CloudPoliciesParams>;
};

export type QueryCurrentEmployeeArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryDataSourceArgs = {
  dataSourceId: Scalars["ID"]["input"];
  requestParams?: InputMaybe<DataSourceRequestParams>;
};

export type QueryDataSourcesArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryEmployeeEmailsArgs = {
  employeeId: Scalars["ID"]["input"];
};

export type QueryExpensesDailyBreakdownArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<BreakdownParams>;
};

export type QueryGeminiDataPreparationArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryMetaBreakdownArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<BreakdownParams>;
};

export type QueryOrganizationConstraintArgs = {
  constraintId: Scalars["ID"]["input"];
};

export type QueryOrganizationFeaturesArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryOrganizationLimitHitsArgs = {
  constraintId: Scalars["ID"]["input"];
  organizationId: Scalars["ID"]["input"];
};

export type QueryOrganizationPerspectivesArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryOrganizationSummaryArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<OrganizationSummaryParams>;
};

export type QueryOrganizationThemeSettingsArgs = {
  organizationId: Scalars["ID"]["input"];
};

export type QueryRelevantFlavorsArgs = {
  organizationId: Scalars["ID"]["input"];
  requestParams?: InputMaybe<Scalars["JSONObject"]["input"]>;
};

export type QueryResourceCountBreakdownArgs = {
  organizationId: Scalars["ID"]["input"];
  params?: InputMaybe<BreakdownParams>;
};

export type ResourceCountBreakdown = {
  __typename?: "ResourceCountBreakdown";
  breakdown: Scalars["JSONObject"]["output"];
  breakdown_by: BreakdownBy;
  count: Scalars["Int"]["output"];
  counts: Scalars["JSONObject"]["output"];
  end_date: Scalars["Int"]["output"];
  first_breakdown: Scalars["Int"]["output"];
  last_breakdown: Scalars["Int"]["output"];
  start_date: Scalars["Int"]["output"];
};

export type ScheduleGeminiDataPreparation = {
  __typename?: "ScheduleGeminiDataPreparation";
  id: Scalars["ID"]["output"];
};

export type StripeSession = {
  __typename?: "StripeSession";
  result: StripeSessionResult;
  url?: Maybe<Scalars["String"]["output"]>;
};

export type StripeSessionResult =
  | "billing_portal_created"
  | "checkout_session_created"
  | "plan_changed"
  | "subscription_canceled"
  | "subscription_reactivated";

export type UpdateDataSourceInput = {
  active?: InputMaybe<Scalars["Boolean"]["input"]>;
  alibabaConfig?: InputMaybe<AlibabaConfigInput>;
  autoImport?: InputMaybe<Scalars["Boolean"]["input"]>;
  awsAssumedRoleConfig?: InputMaybe<AwsAssumedRoleConfigInput>;
  awsLinkedConfig?: InputMaybe<AwsLinkedConfigInput>;
  awsRootConfig?: InputMaybe<AwsRootConfigInput>;
  azureSubscriptionConfig?: InputMaybe<AzureSubscriptionConfigInput>;
  azureTenantConfig?: InputMaybe<AzureTenantConfigInput>;
  databricksConfig?: InputMaybe<DatabricksConfigInput>;
  focusConfig?: InputMaybe<FocusConfigInput>;
  gcpConfig?: InputMaybe<GcpConfigInput>;
  gcpTenantConfig?: InputMaybe<GcpTenantConfigInput>;
  k8sConfig?: InputMaybe<K8sConfigInput>;
  lastImportAt?: InputMaybe<Scalars["Int"]["input"]>;
  mapping?: InputMaybe<Scalars["JSONObject"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
  nebiusConfig?: InputMaybe<NebiusConfigInput>;
};

export type UpdateEmployeeEmailInput = {
  action: UpdateEmployeeEmailsAction;
  emailId: Scalars["ID"]["input"];
};

export type UpdateEmployeeEmailsAction = "disable" | "enable";

export type UpdateEmployeeEmailsInput = {
  disable?: InputMaybe<Array<Scalars["ID"]["input"]>>;
  enable?: InputMaybe<Array<Scalars["ID"]["input"]>>;
};

export type UpdateOrganizationInput = {
  currency?: InputMaybe<Scalars["String"]["input"]>;
  name?: InputMaybe<Scalars["String"]["input"]>;
};

export type ResolverTypeWrapper<T> = Promise<T> | T;

export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<
  TResult,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<
  TResult,
  TKey extends string,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  obj: T,
  context: TContext,
  info: GraphQLResolveInfo
) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<
  TResult = Record<PropertyKey, never>,
  TParent = Record<PropertyKey, never>,
  TContext = Record<PropertyKey, never>,
  TArgs = Record<PropertyKey, never>,
> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

/** Mapping of interface types */
export type ResolversInterfaceTypes<_RefType extends Record<string, unknown>> = {
  DataSourceInterface:
    | AlibabaDataSource
    | AwsDataSource
    | AzureSubscriptionDataSource
    | AzureTenantDataSource
    | DatabricksDataSource
    | EnvironmentDataSource
    | FocusDataSource
    | GcpDataSource
    | GcpTenantDataSource
    | K8sDataSource
    | NebiusDataSource;
};

/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  AlibabaConfig: ResolverTypeWrapper<AlibabaConfig>;
  AlibabaConfigInput: AlibabaConfigInput;
  AlibabaDataSource: ResolverTypeWrapper<AlibabaDataSource>;
  AvailableFiltersParams: AvailableFiltersParams;
  AwsAssumedRoleConfigInput: AwsAssumedRoleConfigInput;
  AwsConfig: ResolverTypeWrapper<AwsConfig>;
  AwsDataSource: ResolverTypeWrapper<AwsDataSource>;
  AwsLinkedConfigInput: AwsLinkedConfigInput;
  AwsRootConfigInput: AwsRootConfigInput;
  AzureSubscriptionConfig: ResolverTypeWrapper<AzureSubscriptionConfig>;
  AzureSubscriptionConfigInput: AzureSubscriptionConfigInput;
  AzureSubscriptionDataSource: ResolverTypeWrapper<AzureSubscriptionDataSource>;
  AzureTenantConfig: ResolverTypeWrapper<AzureTenantConfig>;
  AzureTenantConfigInput: AzureTenantConfigInput;
  AzureTenantDataSource: ResolverTypeWrapper<AzureTenantDataSource>;
  BillingSubscription: ResolverTypeWrapper<BillingSubscription>;
  BillingSubscriptionPlan: ResolverTypeWrapper<BillingSubscriptionPlan>;
  BillingSubscriptionStatus: BillingSubscriptionStatus;
  Boolean: ResolverTypeWrapper<Scalars["Boolean"]["output"]>;
  BreakdownBy: BreakdownBy;
  BreakdownParams: BreakdownParams;
  CleanExpensesParams: CleanExpensesParams;
  CloudPoliciesParams: CloudPoliciesParams;
  CreateDataSourceInput: CreateDataSourceInput;
  CreateStripeCheckoutSessionInput: CreateStripeCheckoutSessionInput;
  DataSourceDetails: ResolverTypeWrapper<DataSourceDetails>;
  DataSourceDiscoveryInfos: ResolverTypeWrapper<DataSourceDiscoveryInfos>;
  DataSourceInterface: ResolverTypeWrapper<ResolversInterfaceTypes<ResolversTypes>["DataSourceInterface"]>;
  DataSourceRequestParams: DataSourceRequestParams;
  DataSourceType: DataSourceType;
  DatabricksConfig: ResolverTypeWrapper<DatabricksConfig>;
  DatabricksConfigInput: DatabricksConfigInput;
  DatabricksDataSource: ResolverTypeWrapper<DatabricksDataSource>;
  Employee: ResolverTypeWrapper<Employee>;
  EmployeeEmail: ResolverTypeWrapper<EmployeeEmail>;
  EnvironmentDataSource: ResolverTypeWrapper<EnvironmentDataSource>;
  ExpensesDailyBreakdown: ResolverTypeWrapper<ExpensesDailyBreakdown>;
  Float: ResolverTypeWrapper<Scalars["Float"]["output"]>;
  FocusConfig: ResolverTypeWrapper<FocusConfig>;
  FocusConfigInput: FocusConfigInput;
  FocusCredentials: ResolverTypeWrapper<FocusCredentials>;
  FocusCredentialsInput: FocusCredentialsInput;
  FocusDataSource: ResolverTypeWrapper<FocusDataSource>;
  GcpBillingDataConfig: ResolverTypeWrapper<GcpBillingDataConfig>;
  GcpBillingDataConfigInput: GcpBillingDataConfigInput;
  GcpConfig: ResolverTypeWrapper<GcpConfig>;
  GcpConfigInput: GcpConfigInput;
  GcpDataSource: ResolverTypeWrapper<GcpDataSource>;
  GcpPricingDataConfig: ResolverTypeWrapper<GcpPricingDataConfig>;
  GcpPricingDataConfigInput: GcpPricingDataConfigInput;
  GcpTenantBillingDataConfig: ResolverTypeWrapper<GcpTenantBillingDataConfig>;
  GcpTenantConfig: ResolverTypeWrapper<GcpTenantConfig>;
  GcpTenantConfigInput: GcpTenantConfigInput;
  GcpTenantDataSource: ResolverTypeWrapper<GcpTenantDataSource>;
  GcpTenantPricingDataConfig: ResolverTypeWrapper<GcpTenantPricingDataConfig>;
  GeminiDataPreparation: ResolverTypeWrapper<GeminiDataPreparation>;
  GeminiDataPreparationStatus: GeminiDataPreparationStatus;
  ID: ResolverTypeWrapper<Scalars["ID"]["output"]>;
  Int: ResolverTypeWrapper<Scalars["Int"]["output"]>;
  Invitation: ResolverTypeWrapper<Invitation>;
  InvitationAssignment: ResolverTypeWrapper<InvitationAssignment>;
  JSONObject: ResolverTypeWrapper<Scalars["JSONObject"]["output"]>;
  K8CostModelConfig: ResolverTypeWrapper<K8CostModelConfig>;
  K8sConfig: ResolverTypeWrapper<K8sConfig>;
  K8sConfigInput: K8sConfigInput;
  K8sDataSource: ResolverTypeWrapper<K8sDataSource>;
  MetaBreakdown: ResolverTypeWrapper<MetaBreakdown>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  NebiusConfig: ResolverTypeWrapper<NebiusConfig>;
  NebiusConfigInput: NebiusConfigInput;
  NebiusDataSource: ResolverTypeWrapper<NebiusDataSource>;
  Organization: ResolverTypeWrapper<Organization>;
  OrganizationConstraint: ResolverTypeWrapper<OrganizationConstraint>;
  OrganizationConstraintType: OrganizationConstraintType;
  OrganizationLimitHit: ResolverTypeWrapper<OrganizationLimitHit>;
  OrganizationSummary: ResolverTypeWrapper<OrganizationSummary>;
  OrganizationSummaryEntities: ResolverTypeWrapper<OrganizationSummaryEntities>;
  OrganizationSummaryEntity: OrganizationSummaryEntity;
  OrganizationSummaryParams: OrganizationSummaryParams;
  QuantityUnit: QuantityUnit;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  ResourceCountBreakdown: ResolverTypeWrapper<ResourceCountBreakdown>;
  ScheduleGeminiDataPreparation: ResolverTypeWrapper<ScheduleGeminiDataPreparation>;
  String: ResolverTypeWrapper<Scalars["String"]["output"]>;
  StripeSession: ResolverTypeWrapper<StripeSession>;
  StripeSessionResult: StripeSessionResult;
  UpdateDataSourceInput: UpdateDataSourceInput;
  UpdateEmployeeEmailInput: UpdateEmployeeEmailInput;
  UpdateEmployeeEmailsAction: UpdateEmployeeEmailsAction;
  UpdateEmployeeEmailsInput: UpdateEmployeeEmailsInput;
  UpdateOrganizationInput: UpdateOrganizationInput;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  AlibabaConfig: AlibabaConfig;
  AlibabaConfigInput: AlibabaConfigInput;
  AlibabaDataSource: AlibabaDataSource;
  AvailableFiltersParams: AvailableFiltersParams;
  AwsAssumedRoleConfigInput: AwsAssumedRoleConfigInput;
  AwsConfig: AwsConfig;
  AwsDataSource: AwsDataSource;
  AwsLinkedConfigInput: AwsLinkedConfigInput;
  AwsRootConfigInput: AwsRootConfigInput;
  AzureSubscriptionConfig: AzureSubscriptionConfig;
  AzureSubscriptionConfigInput: AzureSubscriptionConfigInput;
  AzureSubscriptionDataSource: AzureSubscriptionDataSource;
  AzureTenantConfig: AzureTenantConfig;
  AzureTenantConfigInput: AzureTenantConfigInput;
  AzureTenantDataSource: AzureTenantDataSource;
  BillingSubscription: BillingSubscription;
  BillingSubscriptionPlan: BillingSubscriptionPlan;
  Boolean: Scalars["Boolean"]["output"];
  BreakdownParams: BreakdownParams;
  CleanExpensesParams: CleanExpensesParams;
  CloudPoliciesParams: CloudPoliciesParams;
  CreateDataSourceInput: CreateDataSourceInput;
  CreateStripeCheckoutSessionInput: CreateStripeCheckoutSessionInput;
  DataSourceDetails: DataSourceDetails;
  DataSourceDiscoveryInfos: DataSourceDiscoveryInfos;
  DataSourceInterface: ResolversInterfaceTypes<ResolversParentTypes>["DataSourceInterface"];
  DataSourceRequestParams: DataSourceRequestParams;
  DatabricksConfig: DatabricksConfig;
  DatabricksConfigInput: DatabricksConfigInput;
  DatabricksDataSource: DatabricksDataSource;
  Employee: Employee;
  EmployeeEmail: EmployeeEmail;
  EnvironmentDataSource: EnvironmentDataSource;
  ExpensesDailyBreakdown: ExpensesDailyBreakdown;
  Float: Scalars["Float"]["output"];
  FocusConfig: FocusConfig;
  FocusConfigInput: FocusConfigInput;
  FocusCredentials: FocusCredentials;
  FocusCredentialsInput: FocusCredentialsInput;
  FocusDataSource: FocusDataSource;
  GcpBillingDataConfig: GcpBillingDataConfig;
  GcpBillingDataConfigInput: GcpBillingDataConfigInput;
  GcpConfig: GcpConfig;
  GcpConfigInput: GcpConfigInput;
  GcpDataSource: GcpDataSource;
  GcpPricingDataConfig: GcpPricingDataConfig;
  GcpPricingDataConfigInput: GcpPricingDataConfigInput;
  GcpTenantBillingDataConfig: GcpTenantBillingDataConfig;
  GcpTenantConfig: GcpTenantConfig;
  GcpTenantConfigInput: GcpTenantConfigInput;
  GcpTenantDataSource: GcpTenantDataSource;
  GcpTenantPricingDataConfig: GcpTenantPricingDataConfig;
  GeminiDataPreparation: GeminiDataPreparation;
  ID: Scalars["ID"]["output"];
  Int: Scalars["Int"]["output"];
  Invitation: Invitation;
  InvitationAssignment: InvitationAssignment;
  JSONObject: Scalars["JSONObject"]["output"];
  K8CostModelConfig: K8CostModelConfig;
  K8sConfig: K8sConfig;
  K8sConfigInput: K8sConfigInput;
  K8sDataSource: K8sDataSource;
  MetaBreakdown: MetaBreakdown;
  Mutation: Record<PropertyKey, never>;
  NebiusConfig: NebiusConfig;
  NebiusConfigInput: NebiusConfigInput;
  NebiusDataSource: NebiusDataSource;
  Organization: Organization;
  OrganizationConstraint: OrganizationConstraint;
  OrganizationLimitHit: OrganizationLimitHit;
  OrganizationSummary: OrganizationSummary;
  OrganizationSummaryEntities: OrganizationSummaryEntities;
  OrganizationSummaryParams: OrganizationSummaryParams;
  Query: Record<PropertyKey, never>;
  ResourceCountBreakdown: ResourceCountBreakdown;
  ScheduleGeminiDataPreparation: ScheduleGeminiDataPreparation;
  String: Scalars["String"]["output"];
  StripeSession: StripeSession;
  UpdateDataSourceInput: UpdateDataSourceInput;
  UpdateEmployeeEmailInput: UpdateEmployeeEmailInput;
  UpdateEmployeeEmailsInput: UpdateEmployeeEmailsInput;
  UpdateOrganizationInput: UpdateOrganizationInput;
};

export type AlibabaConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AlibabaConfig"] = ResolversParentTypes["AlibabaConfig"],
> = {
  access_key_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type AlibabaDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AlibabaDataSource"] = ResolversParentTypes["AlibabaDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["AlibabaConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AwsConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AwsConfig"] = ResolversParentTypes["AwsConfig"],
> = {
  access_key_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  assume_role_account_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  assume_role_external_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  assume_role_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  bucket_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  bucket_prefix?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  config_scheme?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  cur_version?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  excluded_regions?: Resolver<Maybe<Array<ResolversTypes["String"]>>, ParentType, ContextType>;
  included_regions?: Resolver<Maybe<Array<ResolversTypes["String"]>>, ParentType, ContextType>;
  linked?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  region_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  report_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  use_edp_discount?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
};

export type AwsDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AwsDataSource"] = ResolversParentTypes["AwsDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["AwsConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_import_source_account_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_import_source_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AzureSubscriptionConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AzureSubscriptionConfig"] = ResolversParentTypes["AzureSubscriptionConfig"],
> = {
  client_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  container?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  directory?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  expense_import_scheme?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  export_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  subscription_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  tenant?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type AzureSubscriptionDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AzureSubscriptionDataSource"] = ResolversParentTypes["AzureSubscriptionDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["AzureSubscriptionConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type AzureTenantConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AzureTenantConfig"] = ResolversParentTypes["AzureTenantConfig"],
> = {
  client_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  tenant?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type AzureTenantDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["AzureTenantDataSource"] = ResolversParentTypes["AzureTenantDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["AzureTenantConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type BillingSubscriptionResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["BillingSubscription"] = ResolversParentTypes["BillingSubscription"],
> = {
  cancel_at_period_end?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  end_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  grace_period_start?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  plan?: Resolver<ResolversTypes["BillingSubscriptionPlan"], ParentType, ContextType>;
  quantity?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  status?: Resolver<ResolversTypes["BillingSubscriptionStatus"], ParentType, ContextType>;
  stripe_status?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  trial_used?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
};

export type BillingSubscriptionPlanResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["BillingSubscriptionPlan"] = ResolversParentTypes["BillingSubscriptionPlan"],
> = {
  created_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  currency?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  customer_id?: Resolver<Maybe<ResolversTypes["ID"]>, ParentType, ContextType>;
  default?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  deleted_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  grace_period_days?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  limits?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  price?: Resolver<Maybe<ResolversTypes["Float"]>, ParentType, ContextType>;
  price_id?: Resolver<Maybe<ResolversTypes["ID"]>, ParentType, ContextType>;
  qty_unit?: Resolver<Maybe<ResolversTypes["QuantityUnit"]>, ParentType, ContextType>;
  trial_days?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
};

export type DataSourceDetailsResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["DataSourceDetails"] = ResolversParentTypes["DataSourceDetails"],
> = {
  cost?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  discovery_infos?: Resolver<Maybe<Array<Maybe<ResolversTypes["DataSourceDiscoveryInfos"]>>>, ParentType, ContextType>;
  forecast?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  last_month_cost?: Resolver<Maybe<ResolversTypes["Float"]>, ParentType, ContextType>;
  resources?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
};

export type DataSourceDiscoveryInfosResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["DataSourceDiscoveryInfos"] = ResolversParentTypes["DataSourceDiscoveryInfos"],
> = {
  cloud_account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  created_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  deleted_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  enabled?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_discovery_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_error_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  observe_time?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  resource_type?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type DataSourceInterfaceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["DataSourceInterface"] = ResolversParentTypes["DataSourceInterface"],
> = {
  __resolveType: TypeResolveFn<
    | "AlibabaDataSource"
    | "AwsDataSource"
    | "AzureSubscriptionDataSource"
    | "AzureTenantDataSource"
    | "DatabricksDataSource"
    | "EnvironmentDataSource"
    | "FocusDataSource"
    | "GcpDataSource"
    | "GcpTenantDataSource"
    | "K8sDataSource"
    | "NebiusDataSource",
    ParentType,
    ContextType
  >;
};

export type DatabricksConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["DatabricksConfig"] = ResolversParentTypes["DatabricksConfig"],
> = {
  account_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  client_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type DatabricksDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["DatabricksDataSource"] = ResolversParentTypes["DatabricksDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["DatabricksConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type EmployeeResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["Employee"] = ResolversParentTypes["Employee"],
> = {
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  jira_connected?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  slack_connected?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
};

export type EmployeeEmailResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["EmployeeEmail"] = ResolversParentTypes["EmployeeEmail"],
> = {
  available_by_role?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  email_template?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  employee_id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  enabled?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
};

export type EnvironmentDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["EnvironmentDataSource"] = ResolversParentTypes["EnvironmentDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type ExpensesDailyBreakdownResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["ExpensesDailyBreakdown"] = ResolversParentTypes["ExpensesDailyBreakdown"],
> = {
  breakdown?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  breakdown_by?: Resolver<ResolversTypes["BreakdownBy"], ParentType, ContextType>;
  counts?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  previous_range_start?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  previous_total?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  start_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  total?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
};

export type FocusConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["FocusConfig"] = ResolversParentTypes["FocusConfig"],
> = {
  bucket_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  bucket_prefix?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  credentials?: Resolver<Maybe<ResolversTypes["FocusCredentials"]>, ParentType, ContextType>;
  file_pattern?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  mapping?: Resolver<Maybe<ResolversTypes["JSONObject"]>, ParentType, ContextType>;
  region_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  s3_endpoint?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type FocusCredentialsResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["FocusCredentials"] = ResolversParentTypes["FocusCredentials"],
> = {
  access_key_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type FocusDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["FocusDataSource"] = ResolversParentTypes["FocusDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["FocusConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GcpBillingDataConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpBillingDataConfig"] = ResolversParentTypes["GcpBillingDataConfig"],
> = {
  dataset_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  project_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  table_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type GcpConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpConfig"] = ResolversParentTypes["GcpConfig"],
> = {
  billing_data?: Resolver<Maybe<ResolversTypes["GcpBillingDataConfig"]>, ParentType, ContextType>;
  pricing_data?: Resolver<Maybe<ResolversTypes["GcpPricingDataConfig"]>, ParentType, ContextType>;
};

export type GcpDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpDataSource"] = ResolversParentTypes["GcpDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["GcpConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GcpPricingDataConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpPricingDataConfig"] = ResolversParentTypes["GcpPricingDataConfig"],
> = {
  dataset_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  project_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  table_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type GcpTenantBillingDataConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpTenantBillingDataConfig"] = ResolversParentTypes["GcpTenantBillingDataConfig"],
> = {
  dataset_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  project_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  table_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type GcpTenantConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpTenantConfig"] = ResolversParentTypes["GcpTenantConfig"],
> = {
  billing_data?: Resolver<Maybe<ResolversTypes["GcpTenantBillingDataConfig"]>, ParentType, ContextType>;
  pricing_data?: Resolver<Maybe<ResolversTypes["GcpTenantPricingDataConfig"]>, ParentType, ContextType>;
};

export type GcpTenantDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpTenantDataSource"] = ResolversParentTypes["GcpTenantDataSource"],
> = {
  account_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["GcpTenantConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type GcpTenantPricingDataConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GcpTenantPricingDataConfig"] = ResolversParentTypes["GcpTenantPricingDataConfig"],
> = {
  dataset_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  project_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  table_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type GeminiDataPreparationResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["GeminiDataPreparation"] = ResolversParentTypes["GeminiDataPreparation"],
> = {
  buckets?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  deleted_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  gemini_id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  status?: Resolver<ResolversTypes["GeminiDataPreparationStatus"], ParentType, ContextType>;
  url?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  valid_until?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
};

export type InvitationResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["Invitation"] = ResolversParentTypes["Invitation"],
> = {
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  invite_assignments?: Resolver<Maybe<Array<ResolversTypes["InvitationAssignment"]>>, ParentType, ContextType>;
  organization?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  owner_email?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  owner_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type InvitationAssignmentResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["InvitationAssignment"] = ResolversParentTypes["InvitationAssignment"],
> = {
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  purpose?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  scope_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  scope_name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  scope_type?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export interface JsonObjectScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes["JSONObject"], any> {
  name: "JSONObject";
}

export type K8CostModelConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["K8CostModelConfig"] = ResolversParentTypes["K8CostModelConfig"],
> = {
  cpu_hourly_cost?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  memory_hourly_cost?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
};

export type K8sConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["K8sConfig"] = ResolversParentTypes["K8sConfig"],
> = {
  cost_model?: Resolver<Maybe<ResolversTypes["K8CostModelConfig"]>, ParentType, ContextType>;
  custom_price?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  user?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type K8sDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["K8sDataSource"] = ResolversParentTypes["K8sDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["K8sConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type MetaBreakdownResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["MetaBreakdown"] = ResolversParentTypes["MetaBreakdown"],
> = {
  breakdown?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  end_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  start_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  totals?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
};

export type MutationResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["Mutation"] = ResolversParentTypes["Mutation"],
> = {
  _empty?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  createDataSource?: Resolver<
    Maybe<ResolversTypes["DataSourceInterface"]>,
    ParentType,
    ContextType,
    RequireFields<MutationCreateDataSourceArgs, "organizationId" | "params">
  >;
  createOrganization?: Resolver<
    Maybe<ResolversTypes["Organization"]>,
    ParentType,
    ContextType,
    RequireFields<MutationCreateOrganizationArgs, "organizationName">
  >;
  createStripeBillingPortalSession?: Resolver<
    Maybe<ResolversTypes["StripeSession"]>,
    ParentType,
    ContextType,
    RequireFields<MutationCreateStripeBillingPortalSessionArgs, "organizationId">
  >;
  createStripeCheckoutSession?: Resolver<
    Maybe<ResolversTypes["StripeSession"]>,
    ParentType,
    ContextType,
    RequireFields<MutationCreateStripeCheckoutSessionArgs, "organizationId" | "params">
  >;
  deleteDataSource?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType,
    RequireFields<MutationDeleteDataSourceArgs, "dataSourceId">
  >;
  deleteOrganization?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType,
    RequireFields<MutationDeleteOrganizationArgs, "organizationId">
  >;
  scheduleDataSourceReimport?: Resolver<
    Maybe<ResolversTypes["Boolean"]>,
    ParentType,
    ContextType,
    RequireFields<MutationScheduleDataSourceReimportArgs, "dataSourceId" | "importFrom">
  >;
  scheduleGeminiDataPreparation?: Resolver<
    Maybe<ResolversTypes["ScheduleGeminiDataPreparation"]>,
    ParentType,
    ContextType,
    RequireFields<MutationScheduleGeminiDataPreparationArgs, "buckets" | "geminiId">
  >;
  updateDataSource?: Resolver<
    Maybe<ResolversTypes["DataSourceInterface"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateDataSourceArgs, "dataSourceId" | "params">
  >;
  updateEmployeeEmail?: Resolver<
    Maybe<ResolversTypes["EmployeeEmail"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateEmployeeEmailArgs, "employeeId" | "params">
  >;
  updateEmployeeEmails?: Resolver<
    Maybe<Array<Maybe<ResolversTypes["EmployeeEmail"]>>>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateEmployeeEmailsArgs, "employeeId" | "params">
  >;
  updateInvitation?: Resolver<
    Maybe<ResolversTypes["String"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateInvitationArgs, "action" | "invitationId">
  >;
  updateOrganization?: Resolver<
    Maybe<ResolversTypes["Organization"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateOrganizationArgs, "organizationId" | "params">
  >;
  updateOrganizationPerspectives?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateOrganizationPerspectivesArgs, "organizationId" | "value">
  >;
  updateOrganizationThemeSettings?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<MutationUpdateOrganizationThemeSettingsArgs, "organizationId" | "value">
  >;
};

export type NebiusConfigResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["NebiusConfig"] = ResolversParentTypes["NebiusConfig"],
> = {
  access_key_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  bucket_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  bucket_prefix?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  cloud_name?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  key_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  service_account_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type NebiusDataSourceResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["NebiusDataSource"] = ResolversParentTypes["NebiusDataSource"],
> = {
  account_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  active?: Resolver<Maybe<ResolversTypes["Boolean"]>, ParentType, ContextType>;
  config?: Resolver<Maybe<ResolversTypes["NebiusConfig"]>, ParentType, ContextType>;
  created_at?: Resolver<Maybe<ResolversTypes["Int"]>, ParentType, ContextType>;
  details?: Resolver<Maybe<ResolversTypes["DataSourceDetails"]>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  last_getting_metric_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_getting_metric_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  last_getting_metrics_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_import_attempt_error?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  parent_id?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  type?: Resolver<ResolversTypes["DataSourceType"], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type OrganizationResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["Organization"] = ResolversParentTypes["Organization"],
> = {
  currency?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  disabled?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  is_demo?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  pool_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type OrganizationConstraintResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["OrganizationConstraint"] = ResolversParentTypes["OrganizationConstraint"],
> = {
  created_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  definition?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  deleted_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  filters?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  last_run?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_run_result?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  organization_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  type?: Resolver<ResolversTypes["OrganizationConstraintType"], ParentType, ContextType>;
};

export type OrganizationLimitHitResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["OrganizationLimitHit"] = ResolversParentTypes["OrganizationLimitHit"],
> = {
  constraint_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  constraint_limit?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
  created_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  deleted_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  organization_id?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  run_result?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  value?: Resolver<ResolversTypes["Float"], ParentType, ContextType>;
};

export type OrganizationSummaryResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["OrganizationSummary"] = ResolversParentTypes["OrganizationSummary"],
> = {
  cleaned_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  created_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  currency?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
  deleted_at?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  disabled?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  entities?: Resolver<ResolversTypes["OrganizationSummaryEntities"], ParentType, ContextType>;
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
  is_demo?: Resolver<ResolversTypes["Boolean"], ParentType, ContextType>;
  name?: Resolver<ResolversTypes["String"], ParentType, ContextType>;
};

export type OrganizationSummaryEntitiesResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["OrganizationSummaryEntities"] = ResolversParentTypes["OrganizationSummaryEntities"],
> = {
  cloud_accounts?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  employees?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  month_expenses?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
};

export type QueryResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["Query"] = ResolversParentTypes["Query"],
> = {
  _empty?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
  availableFilters?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryAvailableFiltersArgs, "organizationId">
  >;
  billingSubscription?: Resolver<
    ResolversTypes["BillingSubscription"],
    ParentType,
    ContextType,
    RequireFields<QueryBillingSubscriptionArgs, "organizationId">
  >;
  billingSubscriptionPlans?: Resolver<
    Array<ResolversTypes["BillingSubscriptionPlan"]>,
    ParentType,
    ContextType,
    RequireFields<QueryBillingSubscriptionPlansArgs, "organizationId">
  >;
  cleanExpenses?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryCleanExpensesArgs, "organizationId">
  >;
  cloudPolicies?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryCloudPoliciesArgs, "organizationId">
  >;
  currentEmployee?: Resolver<
    Maybe<ResolversTypes["Employee"]>,
    ParentType,
    ContextType,
    RequireFields<QueryCurrentEmployeeArgs, "organizationId">
  >;
  dataSource?: Resolver<
    Maybe<ResolversTypes["DataSourceInterface"]>,
    ParentType,
    ContextType,
    RequireFields<QueryDataSourceArgs, "dataSourceId">
  >;
  dataSources?: Resolver<
    Maybe<Array<Maybe<ResolversTypes["DataSourceInterface"]>>>,
    ParentType,
    ContextType,
    RequireFields<QueryDataSourcesArgs, "organizationId">
  >;
  employeeEmails?: Resolver<
    Maybe<Array<Maybe<ResolversTypes["EmployeeEmail"]>>>,
    ParentType,
    ContextType,
    RequireFields<QueryEmployeeEmailsArgs, "employeeId">
  >;
  expensesDailyBreakdown?: Resolver<
    Maybe<ResolversTypes["ExpensesDailyBreakdown"]>,
    ParentType,
    ContextType,
    RequireFields<QueryExpensesDailyBreakdownArgs, "organizationId">
  >;
  geminiDataPreparation?: Resolver<
    ResolversTypes["GeminiDataPreparation"],
    ParentType,
    ContextType,
    RequireFields<QueryGeminiDataPreparationArgs, "id">
  >;
  invitations?: Resolver<Maybe<Array<Maybe<ResolversTypes["Invitation"]>>>, ParentType, ContextType>;
  metaBreakdown?: Resolver<
    Maybe<ResolversTypes["MetaBreakdown"]>,
    ParentType,
    ContextType,
    RequireFields<QueryMetaBreakdownArgs, "organizationId">
  >;
  organizationConstraint?: Resolver<
    Maybe<ResolversTypes["OrganizationConstraint"]>,
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationConstraintArgs, "constraintId">
  >;
  organizationFeatures?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationFeaturesArgs, "organizationId">
  >;
  organizationLimitHits?: Resolver<
    Maybe<Array<ResolversTypes["OrganizationLimitHit"]>>,
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationLimitHitsArgs, "constraintId" | "organizationId">
  >;
  organizationPerspectives?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationPerspectivesArgs, "organizationId">
  >;
  organizationSummary?: Resolver<
    ResolversTypes["OrganizationSummary"],
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationSummaryArgs, "organizationId">
  >;
  organizationThemeSettings?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryOrganizationThemeSettingsArgs, "organizationId">
  >;
  organizations?: Resolver<Array<ResolversTypes["Organization"]>, ParentType, ContextType>;
  relevantFlavors?: Resolver<
    Maybe<ResolversTypes["JSONObject"]>,
    ParentType,
    ContextType,
    RequireFields<QueryRelevantFlavorsArgs, "organizationId">
  >;
  resourceCountBreakdown?: Resolver<
    Maybe<ResolversTypes["ResourceCountBreakdown"]>,
    ParentType,
    ContextType,
    RequireFields<QueryResourceCountBreakdownArgs, "organizationId">
  >;
};

export type ResourceCountBreakdownResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["ResourceCountBreakdown"] = ResolversParentTypes["ResourceCountBreakdown"],
> = {
  breakdown?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  breakdown_by?: Resolver<ResolversTypes["BreakdownBy"], ParentType, ContextType>;
  count?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  counts?: Resolver<ResolversTypes["JSONObject"], ParentType, ContextType>;
  end_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  first_breakdown?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  last_breakdown?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
  start_date?: Resolver<ResolversTypes["Int"], ParentType, ContextType>;
};

export type ScheduleGeminiDataPreparationResolvers<
  ContextType = ContextValue,
  ParentType extends
    ResolversParentTypes["ScheduleGeminiDataPreparation"] = ResolversParentTypes["ScheduleGeminiDataPreparation"],
> = {
  id?: Resolver<ResolversTypes["ID"], ParentType, ContextType>;
};

export type StripeSessionResolvers<
  ContextType = ContextValue,
  ParentType extends ResolversParentTypes["StripeSession"] = ResolversParentTypes["StripeSession"],
> = {
  result?: Resolver<ResolversTypes["StripeSessionResult"], ParentType, ContextType>;
  url?: Resolver<Maybe<ResolversTypes["String"]>, ParentType, ContextType>;
};

export type Resolvers<ContextType = ContextValue> = {
  AlibabaConfig?: AlibabaConfigResolvers<ContextType>;
  AlibabaDataSource?: AlibabaDataSourceResolvers<ContextType>;
  AwsConfig?: AwsConfigResolvers<ContextType>;
  AwsDataSource?: AwsDataSourceResolvers<ContextType>;
  AzureSubscriptionConfig?: AzureSubscriptionConfigResolvers<ContextType>;
  AzureSubscriptionDataSource?: AzureSubscriptionDataSourceResolvers<ContextType>;
  AzureTenantConfig?: AzureTenantConfigResolvers<ContextType>;
  AzureTenantDataSource?: AzureTenantDataSourceResolvers<ContextType>;
  BillingSubscription?: BillingSubscriptionResolvers<ContextType>;
  BillingSubscriptionPlan?: BillingSubscriptionPlanResolvers<ContextType>;
  DataSourceDetails?: DataSourceDetailsResolvers<ContextType>;
  DataSourceDiscoveryInfos?: DataSourceDiscoveryInfosResolvers<ContextType>;
  DataSourceInterface?: DataSourceInterfaceResolvers<ContextType>;
  DatabricksConfig?: DatabricksConfigResolvers<ContextType>;
  DatabricksDataSource?: DatabricksDataSourceResolvers<ContextType>;
  Employee?: EmployeeResolvers<ContextType>;
  EmployeeEmail?: EmployeeEmailResolvers<ContextType>;
  EnvironmentDataSource?: EnvironmentDataSourceResolvers<ContextType>;
  ExpensesDailyBreakdown?: ExpensesDailyBreakdownResolvers<ContextType>;
  FocusConfig?: FocusConfigResolvers<ContextType>;
  FocusCredentials?: FocusCredentialsResolvers<ContextType>;
  FocusDataSource?: FocusDataSourceResolvers<ContextType>;
  GcpBillingDataConfig?: GcpBillingDataConfigResolvers<ContextType>;
  GcpConfig?: GcpConfigResolvers<ContextType>;
  GcpDataSource?: GcpDataSourceResolvers<ContextType>;
  GcpPricingDataConfig?: GcpPricingDataConfigResolvers<ContextType>;
  GcpTenantBillingDataConfig?: GcpTenantBillingDataConfigResolvers<ContextType>;
  GcpTenantConfig?: GcpTenantConfigResolvers<ContextType>;
  GcpTenantDataSource?: GcpTenantDataSourceResolvers<ContextType>;
  GcpTenantPricingDataConfig?: GcpTenantPricingDataConfigResolvers<ContextType>;
  GeminiDataPreparation?: GeminiDataPreparationResolvers<ContextType>;
  Invitation?: InvitationResolvers<ContextType>;
  InvitationAssignment?: InvitationAssignmentResolvers<ContextType>;
  JSONObject?: GraphQLScalarType;
  K8CostModelConfig?: K8CostModelConfigResolvers<ContextType>;
  K8sConfig?: K8sConfigResolvers<ContextType>;
  K8sDataSource?: K8sDataSourceResolvers<ContextType>;
  MetaBreakdown?: MetaBreakdownResolvers<ContextType>;
  Mutation?: MutationResolvers<ContextType>;
  NebiusConfig?: NebiusConfigResolvers<ContextType>;
  NebiusDataSource?: NebiusDataSourceResolvers<ContextType>;
  Organization?: OrganizationResolvers<ContextType>;
  OrganizationConstraint?: OrganizationConstraintResolvers<ContextType>;
  OrganizationLimitHit?: OrganizationLimitHitResolvers<ContextType>;
  OrganizationSummary?: OrganizationSummaryResolvers<ContextType>;
  OrganizationSummaryEntities?: OrganizationSummaryEntitiesResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  ResourceCountBreakdown?: ResourceCountBreakdownResolvers<ContextType>;
  ScheduleGeminiDataPreparation?: ScheduleGeminiDataPreparationResolvers<ContextType>;
  StripeSession?: StripeSessionResolvers<ContextType>;
};
