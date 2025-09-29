import { InputUi } from "../../ui/InputUi";

export type Filters = {
  name: string;
  addressProperty: string;
  minPrice?: number;
  maxPrice?: number;
};

import type { UseFormHandleSubmit, UseFormRegister, UseFormSetValue, SubmitHandler } from 'react-hook-form'

type FilterBarProps = {
  handleSubmit: UseFormHandleSubmit<Filters>;
  register: UseFormRegister<Filters>;
  setValue: UseFormSetValue<Filters>;
  onSubmit: SubmitHandler<Filters>;
  watch?: (...args: any[]) => unknown;
};

export default function FilterBar({
  handleSubmit,
  register,
  setValue,
  onSubmit,
}: FilterBarProps) {
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="bg-white shadow-md rounded-xl p-6 ">
        <h2 className="text-lg font-bold text-slate-700 mb-4">Buscar inmuebles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <InputUi<Filters>
            register={register}
            setValue={setValue}
            name="name"
            placeholder="Nombre..."
            onCleared={() => {
              handleSubmit(onSubmit)();
            }}
          />

          <InputUi<Filters>
            register={register}
            setValue={setValue}
            name="addressProperty"
            placeholder="Dirección..."
            onCleared={() => {
              handleSubmit(onSubmit)();
            }}
          />

          <InputUi<Filters>
            register={register}
            setValue={setValue}
            name="minPrice"
            placeholder="Precio mín..."
            type="number"
            onCleared={() => {
              handleSubmit(onSubmit)();
            }}
          />

          <InputUi<Filters>
            register={register}
            setValue={setValue}
            name="maxPrice"
            placeholder="Precio máx..."
            type="number"
            onCleared={() => {
              handleSubmit(onSubmit)();
            }}
          />
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-slate-800 text-white font-semibold shadow-md hover:bg-slate-700 active:scale-[0.98] transition-transform"
          >
            Filtrar
          </button>
        </div>
      </div>
    </form>
  );
}
