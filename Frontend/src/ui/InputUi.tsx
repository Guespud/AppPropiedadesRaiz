import type { HTMLInputTypeAttribute } from "react";
import type { UseFormRegister, UseFormSetValue, FieldValues, RegisterOptions, Path } from "react-hook-form";

type InputUiProps<T extends FieldValues = FieldValues> = {
  register: UseFormRegister<T>;
  setValue: UseFormSetValue<T>;
  name: Path<T>;
  validation?: RegisterOptions<T, Path<T>>;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
  className?: string;
  onCleared?: (name: string) => void;
};

export function InputUi<T extends FieldValues = FieldValues>({
  register,
  name,
  validation,
  type = "text",
  placeholder = "Buscar...",
  className = "",
  setValue,
  onCleared,
}: InputUiProps<T>) {
  const clearInput = (fieldName: string) => {
    setValue(fieldName as any, "" as any);
    onCleared?.(fieldName);
  };

  return (
    <div
      className={`flex items-center border pr-3 gap-2 bg-white border-gray-300 h-[46px] rounded-md overflow-hidden shadow-sm w-full ${className}`}
    >
      <input
        type={type}
        placeholder={placeholder}
        className="w-full h-full pl-4 outline-none placeholder-gray-500 text-sm"
        {...register(name, validation)}
      />

      <button
        type="button"
        onClick={() => clearInput(name)}
        aria-label="clear"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-5 h-5 text-gray-700"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}
