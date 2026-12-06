import { type NavGroup, navGroups, withUpdateDataSections } from "#components/sidebar/nav-groups";
import { useUpdateDataSections } from "#hooks/use-update-data-sections";

/**
 * The sidebar's sections and pages, with the switched-on plugins' Update Data subpages in its
 * submenu, for the sidebar and the breadcrumbs.
 */
export function useNavGroups(): readonly NavGroup[] {
  const { sections } = useUpdateDataSections();
  return withUpdateDataSections(navGroups, sections);
}
