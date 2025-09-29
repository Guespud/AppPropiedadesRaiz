export const ROUTES = {
  home: "home",
  properties: "/properties",
  properties_id: "/properties/:id",
  properties_edit: "/properties/:id/edit",
  create_properties: "/create_properties",
  goToProperty: (id: string | number) => `/properties/${id}`,
  goToPropertyEdit: (id: string | number) => `/properties/${id}/edit`,
};
