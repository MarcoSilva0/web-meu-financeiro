import { CONFIG } from 'src/config-global';

import { EditFinancialRecordView } from 'src/sections/financial-record/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Editar entrada - ${CONFIG.appName}`}</title>

      <EditFinancialRecordView title="Editar entrada" backPath="/entrada" />
    </>
  );
}
