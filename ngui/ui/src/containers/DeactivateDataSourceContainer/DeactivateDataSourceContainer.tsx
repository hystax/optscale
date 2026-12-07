import DeleteEntity from "components/DeleteEntity";
import { useUpdateDataSourceMutation } from "graphql/__generated__/hooks/restapi";

type DeactivateDataSourceContainerProps = {
  id: string;
  name: string;
  closeSideModal: () => void;
};

const DeactivateDataSourceContainer = ({ id, name, closeSideModal }: DeactivateDataSourceContainerProps) => {
  const [updateDataSource, { loading }] = useUpdateDataSourceMutation();

  const onDeactivate = () =>
    updateDataSource({
      variables: {
        dataSourceId: id,
        params: {
          active: false,
        },
      },
    }).then(closeSideModal);

  return (
    <DeleteEntity
      message={{
        messageId: "deactivateDataSourceQuestion",
        values: { name, strong: (chunks) => <strong>{chunks}</strong> },
      }}
      isLoading={loading}
      onCancel={closeSideModal}
      deleteButtonProps={{
        messageId: "deactivate",
        onDelete: onDeactivate,
      }}
      dataTestIds={{
        text: "p_deactivate_data_source",
        deleteButton: "btn_deactivate",
        cancelButton: "btn_cancel",
      }}
    />
  );
};

export default DeactivateDataSourceContainer;
