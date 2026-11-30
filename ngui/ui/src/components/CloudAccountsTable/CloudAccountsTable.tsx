import { useMemo } from "react";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import StopCircleOutlinedIcon from "@mui/icons-material/StopCircleOutlined";
import { Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { FormattedMessage } from "react-intl";
import { useNavigate } from "react-router-dom";
import CaptionedCell from "components/CaptionedCell";
import Circle from "components/Circle";
import CloudLabel from "components/CloudLabel";
import CloudType from "components/CloudType";
import FormattedMoney from "components/FormattedMoney";
import IconLabel from "components/IconLabel";
import Table from "components/Table";
import Expander from "components/Table/components/Expander";
import TableLoader from "components/TableLoader";
import Tooltip from "components/Tooltip";
import { intl } from "translations/react-intl-config";
import { CLOUD_ACCOUNT_CONNECT } from "urls";
import { getColorScale } from "utils/charts";
import { AWS_CNR, FORMATTED_MONEY_TYPES } from "utils/constants";
import { BILLING_IMPORT_STATUS, getBillingImportStatus, summarizeChildrenDetails } from "utils/dataSources";
import useStyles from "./CloudAccountsTable.styles";

const LastImportedFromCaption = ({ cloudAccounts, lastImportSourceId, lastImportSourceAccountId, dataTestId }) => {
  const rootDataSource = lastImportSourceId
    ? cloudAccounts.find(({ id: cloudAccountId }) => cloudAccountId === lastImportSourceId)
    : undefined;

  const getValue = () => {
    if (rootDataSource) {
      return <CloudLabel id={rootDataSource.id} name={rootDataSource.name} type={rootDataSource.type} />;
    }

    if (lastImportSourceId || lastImportSourceAccountId) {
      return (
        <>
          {lastImportSourceAccountId ?? lastImportSourceId} <FormattedMessage id="deletedLabel" />
        </>
      );
    }

    return <FormattedMessage id="unknown" />;
  };

  return (
    <Typography
      component="div"
      variant="caption"
      data-test-id={dataTestId}
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}
    >
      <FormattedMessage id="lastFilledByRootAccount" />: {getValue()}
    </Typography>
  );
};

const NameCell = ({
  row: {
    original: {
      id,
      name,
      type,
      config,
      details: { cost } = {},
      last_import_at: lastImportAt,
      last_import_attempt_at: lastImportAttemptAt,
      last_import_attempt_error: lastImportAttemptError,
      last_import_source_id: lastImportSourceId,
      last_import_source_account_id: lastImportSourceAccountId,
      active,
      children,
      isMasterAwsAccount,
    },
    index,
  },
  colorScale,
  cloudAccounts,
}) => {
  const importStatus = getBillingImportStatus({
    timestamp: lastImportAt,
    attemptTimestamp: lastImportAttemptAt,
    error: lastImportAttemptError,
  });

  const isLinkedAwsAccount = type === AWS_CNR && config?.linked;

  const captions = [
    active === false && {
      key: "inactive",
      node: (
        <Typography component="div" variant="caption">
          <Tooltip title={<FormattedMessage id="dataSourceInactiveDescription" />}>
            <span>
              <IconLabel
                icon={<StopCircleOutlinedIcon fontSize="inherit" color="warning" />}
                label={<FormattedMessage id="inactive" />}
              />
            </span>
          </Tooltip>
        </Typography>
      ),
    },
    // the import error of an inactive data source is the reason it was deactivated, "inactive" caption covers it
    active !== false &&
      importStatus === BILLING_IMPORT_STATUS.ERROR && {
        key: "import_failed",
        node: (
          <Typography component="div" variant="caption">
            <Tooltip title={lastImportAttemptError}>
              <span>
                <IconLabel
                  icon={<ErrorOutlineOutlinedIcon fontSize="inherit" color="error" />}
                  label={<FormattedMessage id="billingImportFailed" />}
                />
              </span>
            </Tooltip>
          </Typography>
        ),
      },
    isLinkedAwsAccount && {
      key: "last_import_from",
      node: (
        <LastImportedFromCaption
          cloudAccounts={cloudAccounts}
          lastImportSourceId={lastImportSourceId}
          lastImportSourceAccountId={lastImportSourceAccountId}
          dataTestId={`caption_last_import_from_${index}`}
        />
      ),
    },
  ].filter(Boolean);

  return (
    <CaptionedCell caption={captions.length ? captions : undefined}>
      <CloudLabel
        id={id}
        name={name}
        type={type}
        dataTestId={`link_cloud_${index}`}
        startAdornment={cost && !children ? <Circle color={colorScale(id)} mr={1} /> : null}
        endAdornment={
          isMasterAwsAccount ? (
            <Tooltip title={<FormattedMessage id="awsRootAccountTooltip" />}>
              <AccountTreeOutlinedIcon fontSize="small" color="action" sx={{ ml: 1 }} data-test-id={`icon_aws_root_${index}`} />
            </Tooltip>
          ) : null
        }
      />
    </CaptionedCell>
  );
};

const CloudAccountsTable = ({ cloudAccounts = [], isLoading = false }) => {
  const navigate = useNavigate();

  const theme = useTheme();

  const { classes } = useStyles();

  const columns = useMemo(() => {
    const colorScale = getColorScale(theme.palette.chart);
    return [
      {
        header: intl.formatMessage({ id: "name" }),
        accessorKey: "name",
        cell: (cellData) => (
          <div className={classes.nameCellWrapper}>
            <Expander row={cellData.row} />
            <NameCell {...cellData} colorScale={colorScale} cloudAccounts={cloudAccounts} />
          </div>
        ),
      },
      {
        header: intl.formatMessage({ id: "type" }),
        accessorKey: "type",
        cell: ({ cell }) => <CloudType type={cell.getValue()} />,
      },
      {
        header: intl.formatMessage({ id: "resourcesChargedThisMonth" }),
        id: "details.resources",
        accessorFn: (originalRow) => originalRow.details?.resources,
        emptyValue: "0",
      },
      {
        header: intl.formatMessage({ id: "expensesUpToDateThisMonth" }),
        id: "details.cost",
        accessorFn: (originalRow) => originalRow.details?.cost,
        cell: ({ cell }) => <FormattedMoney type={FORMATTED_MONEY_TYPES.COMMON} value={cell.getValue()} />,
        defaultSort: "desc",
      },
      {
        header: intl.formatMessage({ id: "expensesForecastThisMonth" }),
        id: "details.forecast",
        accessorFn: (originalRow) => originalRow.details?.forecast,
        cell: ({ cell }) => <FormattedMoney type={FORMATTED_MONEY_TYPES.COMMON} value={cell.getValue()} />,
      },
    ];
  }, [theme.palette.chart, classes.nameCellWrapper, cloudAccounts]);

  const data = useMemo(
    () =>
      cloudAccounts
        .map((dataSource) => {
          const { id, type, config } = dataSource;
          const children = cloudAccounts.filter(({ parent_id: parentId }) => parentId === id);
          const childrenDetails = summarizeChildrenDetails(children);
          return {
            ...dataSource,
            children,
            isMasterAwsAccount: type === AWS_CNR && !config?.linked,
            details: { ...dataSource.details, ...childrenDetails },
          };
        })
        .filter(({ parent_id: parentId }) => !parentId),
    [cloudAccounts]
  );

  const actionBarDefinition = {
    items: [
      {
        key: "bu-add",
        dataTestId: "btn_add",
        icon: <AddOutlinedIcon fontSize="small" />,
        messageId: "add",
        color: "success",
        variant: "contained",
        type: "button",
        action: () => navigate(CLOUD_ACCOUNT_CONNECT),
        requiredActions: ["MANAGE_CLOUD_CREDENTIALS"],
      },
    ],
  };

  return isLoading ? (
    <TableLoader columnsCounter={columns.length} showHeader />
  ) : (
    <Table
      dataTestIds={{
        container: "table_accs",
      }}
      data={data}
      columns={columns}
      localization={{
        emptyMessageId: "noDataSources",
      }}
      pageSize={50}
      withExpanded
      actionBar={{
        show: true,
        definition: actionBarDefinition,
      }}
    />
  );
};

export default CloudAccountsTable;
