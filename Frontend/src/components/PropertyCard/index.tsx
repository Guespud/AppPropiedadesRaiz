export type Property = {
  addressProperty: string;
  id: string;
  idOwner: string;
  image: string;
  priceProperty: number;
  name?: string;
};

type Props = {
  property: Property;
  onClick?: (id: string) => void;
};

export default function PropertyCard({ property, onClick }: Props) {
  return (
    <>
      <div className="max-w-sm rounded-2xl bg-white shadow-lg overflow-hidden hover:shadow-2xl duration-300">
        <div className="relative">
          <img
            src={import.meta.env?.VITE_API_IMAGE + property.image}
            alt={property.name}
            className="h-48 w-full object-cover"
          />
        </div>

        <div className="p-5">
          <h2 className="text-xl font-bold text-slate-800">{property.name}</h2>
          <p className="mt-1 text-sm text-gray-500">
            {property.addressProperty}
          </p>

          <p className="mt-3 text-base font-extrabold text-slate-800">
            {new Intl.NumberFormat("es-CO", {
              style: "currency",
              currency: "COP",
            }).format(property.priceProperty)}
          </p>

          <div className="mt-4 flex gap-3">
            <button
              onClick={() => onClick?.(property.id)}
              className="flex-1 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white shadow-md duration-200 hover:bg-slate-700"
            >
              Ver detalles
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
