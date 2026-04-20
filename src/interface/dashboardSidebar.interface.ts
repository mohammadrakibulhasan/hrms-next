
//Define an interface for the Dashboard sidebar menu
interface SubItem {
  label: string;
  link?: string;
  subItems?: SubItem[];
  permissions?: string[];
  /** If set, user must have one of these Spatie role names (e.g. Tenant Admin). */
  roles?: string[];
};

interface MenuItem {
  id: number;
  label: string;
  icon?: string;
  link?: string;
  subItems?: SubItem[];
  permissions?: string[];
  roles?: string[];
};

export interface SidebarCategory {
  id: number;
  category: string;
  items: MenuItem[];
};