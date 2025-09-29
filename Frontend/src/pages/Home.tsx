import FilterBar from "../components/FilterBar";
import PropertyCard, { type Property } from "../components/PropertyCard";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { Loader } from "../ui/Loader";
import EmptyState from "../ui/EmptyState";
import { useHomePage } from "../hooks/pages/useHomePage";
import Paginator from "../components/Paginator";

export default function Home() {
  const navigate = useNavigate();
  const { isLoading, list, entryLoader, onSubmit, form, goToCreate, refresh } = useHomePage();
  const { handleSubmit, watch, register, setValue } = form;

  return (
    <div className="mx-auto max-w-6xl p-4 space-y-4">
      <FilterBar
        handleSubmit={handleSubmit}
        watch={watch}
        register={register}
        setValue={setValue}
        onSubmit={onSubmit}
      />
      {isLoading && <Loader />}

      {list.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((p: Property) => (
              <PropertyCard
                key={p.id}
                property={p}
                onClick={(id) => navigate(ROUTES?.goToProperty(id), { state: { showLoader: true } })}
              />
            ))}
          </div>
          <div className="mt-6">
            <Paginator />
          </div>
        </>
      ) : (
        <EmptyState onClear={goToCreate} onChange={refresh} />
      )}

      {entryLoader && (
        <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-sm flex items-center justify-center">
          <Loader />
        </div>
      )}
    </div>
  );
}
