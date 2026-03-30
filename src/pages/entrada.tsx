import { CONFIG } from 'src/config-global';

import { FinancialRecordsView } from 'src/sections/financial-record/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Entrada - ${CONFIG.appName}`}</title>

      <FinancialRecordsView
        type="income"
        title="Entradas"
        addButtonLabel="Nova entrada"
        addPath="/entrada/nova"
        editBasePath="/entrada"
      />
    </>
  );
}
