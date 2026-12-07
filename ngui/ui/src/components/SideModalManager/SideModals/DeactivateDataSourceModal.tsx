import DeactivateDataSourceContainer from "containers/DeactivateDataSourceContainer";
import BaseSideModal from "./BaseSideModal";

class DeactivateDataSourceModal extends BaseSideModal {
  get headerProps() {
    return {
      messageId: "deactivate:entity",
      color: "error",
      formattedMessageValues: { name: this.payload?.name },
      dataTestIds: {
        title: "lbl_deactivate_data_source",
        closeButton: "btn_close",
      },
    };
  }

  dataTestId = "smodal_deactivate_data_source";

  get content() {
    return (
      <DeactivateDataSourceContainer id={this.payload?.id} name={this.payload?.name} closeSideModal={this.closeSideModal} />
    );
  }
}

export default DeactivateDataSourceModal;
