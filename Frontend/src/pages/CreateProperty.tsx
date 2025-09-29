import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateProperty,
  type CreatePropertyInput,
  type CreatePropertyResponse,
} from "../hooks/useCreateProperty";
import { Loader } from "../ui/Loader";
import ConfirmModal from "../ui/ConfirmModal";

type FormValues = {
  idOwner: string;
  name: string;
  addressProperty: string;
  priceProperty: string;
  image: FileList;
};

export const CreateProperty = () => {
  const { createProperty, isLoading } = useCreateProperty();
  const [imageName, setImageName] = useState<string>("");
  const [toast, setToast] = useState<{
    visible: boolean;
    type: "success" | "error";
    message: string;
  }>({ visible: false, type: "success", message: "" });
  const [showConfirm, setShowConfirm] = useState(false);
  const showToast = (
    type: "success" | "error",
    message: string,
    timeout = 2500
  ) => {
    setToast({ visible: true, type, message });
    window.setTimeout(
      () => setToast((t) => ({ ...t, visible: false })),
      timeout
    );
  };

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    resetField,
  } = useForm<FormValues>({
    defaultValues: {
      idOwner: "",
      name: "",
      addressProperty: "",
      priceProperty: "",
      image: undefined as unknown as FileList,
    },
  });

  const selectedFile = watch("image")?.[0];
  const imagePreviewUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ""),
    [selectedFile]
  );

  const onSubmit = async (values: FormValues) => {
    const price = Number(values.priceProperty);
    const file = values.image?.[0];
    if (!file) return;

    const payload: CreatePropertyInput = {
      idOwner: values.idOwner.trim(),
      name: values.name.trim(),
      addressProperty: values.addressProperty.trim(),
      priceProperty: price,
      image: file,
    };

    const extractErrorMessage = (err: unknown): string => {
      if (err instanceof Error) return err.message;
      if (typeof err === "string") return err;
      const e = err as {
        message?: string;
        details?: { message?: string; error?: { msg?: string } };
      };
      return (
        e?.message ??
        e?.details?.message ??
        e?.details?.error?.msg ??
        "No se pudo crear la propiedad"
      );
    };

    try {
      const res = (await createProperty(payload)) as
        | CreatePropertyResponse
        | undefined;
      if (res) {
        const msg = res.message ?? "Propiedades obtenidas correctamente";
        showToast("success", msg);
        reset({
          idOwner: "",
          name: "",
          addressProperty: "",
          priceProperty: "",
          image: undefined as unknown as FileList,
        });
        setImageName("");
      }
    } catch (e) {
      showToast("error", extractErrorMessage(e));
    }
  };

  const isValidImage = (files: FileList) => {
    if (!files || files.length === 0) return "La imagen es requerida";
    const file = files[0];
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type))
      return "Formato inválido. Usa JPG, PNG o WEBP";
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) return "La imagen debe ser menor a 5 MB";
    return true;
  };

  const handleClearImage = () => {
    if (imagePreviewUrl) {
      try { URL.revokeObjectURL(imagePreviewUrl); } catch { void 0; }
    }
    resetField("image");
    setImageName("");
  };

  const confirmCreate = () => {
    setShowConfirm(false);
    handleSubmit(onSubmit)();
  };

  return (
    <div className="mx-auto max-w-3xl p-4">
      {toast.visible && (
        <div
          className={`fixed right-6 top-20 z-50 px-4 py-3 rounded-lg shadow ${
            toast.type === "success"
              ? "bg-green-50 border-green-300 text-green-800"
              : "bg-red-50 border-red-300 text-red-800"
          }`}
        >
          <span className="font-medium">{toast.message}</span>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm  p-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Nuevo Inmueble</h1>
        </div>
        <p className="text-gray-600 mt-1">
          Introduce los detalles del inmueble que deseas registrar.
        </p>

        <form
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="sm:col-span-1">
            <label
              htmlFor="idOwner"
              className="block text-gray-800 font-semibold text-sm"
            >
              Propietario (IdOwner)
            </label>
            <div className="mt-2">
              <input
                id="idOwner"
                type="text"
                className="block w-full rounded-md py-1.5 px-2 ring-1 ring-inset ring-gray-400 focus:text-gray-800"
                {...register("idOwner", {
                  required: "El propietario es requerido",
                  minLength: { value: 2, message: "Mínimo 2 caracteres" },
                })}
              />
            </div>
            <label className={`pt-1 block text-sm ${errors.idOwner ? 'text-red-600' : 'text-gray-500'}`}>
              {errors.idOwner?.message ??
                "Identificador o nombre del propietario"}
            </label>
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="name"
              className="block text-gray-800 font-semibold text-sm"
            >
              Nombre
            </label>
            <div className="mt-2">
              <input
                id="name"
                type="text"
                className="block w-full rounded-md py-1.5 px-2 ring-1 ring-inset ring-gray-400 focus:text-gray-800"
                {...register("name", {
                  required: "El nombre es requerido",
                  minLength: { value: 2, message: "Mínimo 2 caracteres" },
                })}
              />
            </div>
            <label className={`pt-1 block text-sm ${errors.name ? 'text-red-600' : 'text-gray-500'}`}>
              {errors.name?.message ?? "Nombre de la propiedad"}
            </label>
          </div>

          <div className="sm:col-span-1">
            <label
              htmlFor="addressProperty"
              className="block text-gray-800 font-semibold text-sm"
            >
              Dirección
            </label>
            <div className="mt-2">
              <input
                id="addressProperty"
                type="text"
                className="block w-full rounded-md py-1.5 px-2 ring-1 ring-inset ring-gray-400 focus:text-gray-800"
                {...register("addressProperty", {
                  required: "La dirección es requerida",
                  minLength: { value: 4, message: "Mínimo 4 caracteres" },
                })}
              />
            </div>
            <label className={`pt-1 block text-sm ${errors.addressProperty ? 'text-red-600' : 'text-gray-500'}`}>
              {errors.addressProperty?.message ??
                "Incluye calle, número y ciudad"}
            </label>
          </div>

          {/* Price */}
          <div className="sm:col-span-1">
            <label
              htmlFor="priceProperty"
              className="block text-gray-800 font-semibold text-sm"
            >
              Precio
            </label>
            <div className="mt-2">
              <input
                id="priceProperty"
                inputMode="numeric"
                type="number"
                className="block w-full rounded-md py-1.5 px-2 ring-1 ring-inset ring-gray-400 focus:text-gray-800"
                {...register("priceProperty", {
                  required: "El precio es requerido",
                  validate: (v) => {
                    const n = Number(v);
                    if (!Number.isFinite(n)) return "Debe ser un número válido";
                    if (n <= 0) return "Debe ser mayor a 0";
                    return true;
                  },
                })}
              />
            </div>
            <label className={`pt-1 block text-sm ${errors.priceProperty ? 'text-red-600' : 'text-gray-500'}`}>
              {errors.priceProperty?.message ?? "Valor en COP"}
            </label>
          </div>

          {imagePreviewUrl ? (
            <div className="sm:col-span-2  flex w-full items-center justify-between p-3 text-base font-bold text-gray-900 rounded-lg bg-gray-50 dark:bg-slate-800 mb-49">
              <div className="flex items-center gap-3">
                <img
                  src={imagePreviewUrl}
                  alt="preview"
                  className="w-10 h-10 object-cover rounded-md"
                />
                <span className="px-2 py-0.5 text-xs font-medium text-gray-500 bg-gray-200 rounded-sm dark:bg-gray-700 dark:text-gray-400">
                  Imagen
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearImage}
                className="ml-auto px-2 py-1 text-sm font-medium text-gray-500 bg-gray-200 rounded-sm hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-400"
              >
                ✕
              </button>
            </div>
          ) : (
            <div className="sm:col-span-2 flex flex-col">
              <label
                htmlFor="image"
                className="block text-gray-800 font-semibold text-sm"
              >
                Imagen
              </label>
              <label htmlFor="image" className="custum-file-upload mt-2">
                <div className="icon">
                  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M10 1C9.73478 1 9.48043 1.10536 9.29289 1.29289L3.29289 7.29289C3.10536 7.48043 3 7.73478 3 8V20C3 21.6569 4.34315 23 6 23H7C7.55228 23 8 22.5523 8 22C8 21.4477 7.55228 21 7 21H6C5.44772 21 5 20.5523 5 20V9H10C10.5523 9 11 8.55228 11 8V3H18C18.5523 3 19 3.44772 19 4V9C19 9.55228 19.4477 10 20 10C20.5523 10 21 9.55228 21 9V4C21 2.34315 19.6569 1 18 1H10ZM9 7H6.41421L9 4.41421V7ZM14 15.5C14 14.1193 15.1193 13 16.5 13C17.8807 13 19 14.1193 19 15.5V16V17H20C21.1046 17 22 17.8954 22 19C22 20.1046 21.1046 21 20 21H13C11.8954 21 11 20.1046 11 19C11 17.8954 11.8954 17 13 17H14V16V15.5ZM16.5 11C14.142 11 12.2076 12.8136 12.0156 15.122C10.2825 15.5606 9 17.1305 9 19C9 21.2091 10.7909 23 13 23H20C22.2091 23 24 21.2091 24 19C24 17.1305 22.7175 15.5606 20.9844 15.122C20.7924 12.8136 18.858 11 16.5 11Z"
                    ></path>
                  </svg>
                </div>
                <div className="text">
                  <span>{imageName || "Click para cargar imagen"}</span>
                </div>
                <input
                  id="image"
                  type="file"
                  accept="image/*"
                  {...register("image", {
                    validate: isValidImage,
                    onChange: (e) => {
                      const files = (e.target as HTMLInputElement).files;
                      setImageName(files && files[0] ? files[0].name : "");
                    },
                  })}
                />
              </label>
              <label
                className={`pt-1 block text-sm ${
                  errors.image ? "text-red-600" : "text-gray-500"
                }`}
              >
                {errors.image?.message
                  ? String(errors.image.message)
                  : "Formatos: JPG, PNG o WEBP (máx 5MB)"}
              </label>
            </div>
          )}

          <div className="sm:col-span-2 flex justify-end mt-2">
            <button
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-slate-800 hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              type="button"
              onClick={() => setShowConfirm(true)}
            >
              Crear inmueble
            </button>
            {isLoading && <Loader />}
          </div>
        </form>
        <ConfirmModal
          open={showConfirm}
          title="¿Guardar nuevo inmueble?"
          description="Confirma que deseas guardar este inmueble."
          variant="primary"
          confirmText="Guardar"
          cancelText="Cancelar"
          loading={isLoading}
          onCancel={() => setShowConfirm(false)}
          onConfirm={confirmCreate}
        />
      </div>
    </div>
  );
};
