import CloudAccountDetails from "components/CloudAccountDetails";
import { useDataSourceQuery, useUpdateDataSourceMutation } from "graphql/__generated__/hooks/restapi";

type CloudAccountDetailsContainerProps = {
  cloudAccountId: string;
};

const CloudAccountDetailsContainer = ({ cloudAccountId }: CloudAccountDetailsContainerProps) => {
  const { loading, data } = useDataSourceQuery({
    variables: {
      dataSourceId: cloudAccountId,
      requestParams: {
        details: true,
      },
    },
  });

  const [updateDataSource, { loading: isActivateLoading }] = useUpdateDataSourceMutation();

  const onActivate = () =>
    updateDataSource({
      variables: {
        dataSourceId: cloudAccountId,
        params: {
          active: true,
        },
      },
    });

  return (
    <CloudAccountDetails
      data={data?.dataSource}
      isLoading={loading}
      onActivate={onActivate}
      isActivateLoading={isActivateLoading}
    />
  );
};

export default CloudAccountDetailsContainer;
