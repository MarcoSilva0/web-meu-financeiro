import { CONFIG } from 'src/config-global';

import { FinancialRecordsView } from 'src/sections/financial-record/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Saida - ${CONFIG.appName}`}</title>

      <FinancialRecordsView
        type="expense"
        title="Saidas"
        addButtonLabel="Nova saida"
        addPath="/saida/nova"
        editBasePath="/saida"
      />
    </>
  );
}
