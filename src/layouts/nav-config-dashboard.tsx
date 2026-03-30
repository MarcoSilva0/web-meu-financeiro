import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => <SvgColor src={`/assets/icons/navbar/${name}.svg`} />;

export type NavItem = {
  title: string;
  path: string;
  icon: React.ReactNode;
  info?: React.ReactNode;
};

export const navData = [
  {
    title: 'Dashboard',
    path: '/',
    icon: icon('ic-analytics'),
  },
  {
    title: 'Entrada',
    path: '/entrada',
    icon: icon('ic-arrow-up'),
  },
  {
    title: 'Saída',
    path: '/saida',
    icon: icon('ic-arrow-down'),
    // info: (
    //   <Label color="error" variant="inverted">
    //     +3
    //   </Label>
    // ),
  },
  {
    title: 'Categorias',
    path: '/categorias',
    icon: icon('ic-category'),
  },
];
