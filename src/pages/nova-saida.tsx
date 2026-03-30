import { CONFIG } from 'src/config-global';

import { NewFinancialRecordView } from 'src/sections/financial-record/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Nova saida - ${CONFIG.appName}`}</title>

      <NewFinancialRecordView type="expense" title="Nova saida" backPath="/saida" />
    </>
  );
}
