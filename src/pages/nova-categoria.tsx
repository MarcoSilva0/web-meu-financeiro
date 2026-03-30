import { CONFIG } from 'src/config-global';

import { NewCategoryView } from 'src/sections/category/view';

// ----------------------------------------------------------------------

export default function Page() {
  return (
    <>
      <title>{`Nova categoria - ${CONFIG.appName}`}</title>

      <NewCategoryView />
    </>
  );
}
