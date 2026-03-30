import { CONFIG } from 'src/config-global';

import { NewFinancialRecordView } from 'src/sections/financial-record/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Nova entrada - ${CONFIG.appName}`}</title>

      <NewFinancialRecordView type="income" title="Nova entrada" backPath="/entrada" />
    </>
  );
}
