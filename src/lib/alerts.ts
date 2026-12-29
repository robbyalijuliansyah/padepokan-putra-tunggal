import Swal, { type SweetAlertIcon } from "sweetalert2";

function getThemeColors() {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return {
      background: "#16241C",
      color: "#F1ECE3",
      confirmButtonColor: "#2F6F4E",
      cancelButtonColor: "#283C30",
      denyButtonColor: "#B91C1C",
    };
  }
  return {
    background: "#FFFFFF",
    color: "#1F2924",
    confirmButtonColor: "#1E4631",
    cancelButtonColor: "#5A665F",
    denyButtonColor: "#B91C1C",
  };
}

export async function showSuccessAlert(title: string, text?: string) {
  const theme = getThemeColors();
  return Swal.fire({
    icon: "success",
    title,
    text,
    confirmButtonText: "Oke",
    timer: 2600,
    timerProgressBar: true,
    ...theme,
    customClass: {
      popup: "rounded-2xl border border-borderline",
      confirmButton: "rounded-full px-6 py-2.5 text-sm font-semibold",
    },
  });
}

export async function showErrorAlert(title: string, text?: string) {
  const theme = getThemeColors();
  return Swal.fire({
    icon: "error",
    title,
    text,
    confirmButtonText: "Tutup",
    ...theme,
    customClass: {
      popup: "rounded-2xl border border-borderline",
      confirmButton: "rounded-full px-6 py-2.5 text-sm font-semibold",
    },
  });
}

export async function showToast(
  title: string,
  icon: SweetAlertIcon = "success"
) {
  const theme = getThemeColors();
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
    background: theme.background,
    color: theme.color,
    customClass: {
      popup: "rounded-xl border border-borderline shadow-soft",
    },
  });
}

export async function confirmLogoutDialog(): Promise<boolean> {
  const theme = getThemeColors();
  const result = await Swal.fire({
    icon: "question",
    title: "Keluar dari Panel Admin?",
    text: "Sesi login Anda akan diakhiri dan Anda perlu masuk kembali untuk mengelola katalog.",
    showCancelButton: true,
    confirmButtonText: "Ya, Keluar",
    cancelButtonText: "Batal",
    reverseButtons: true,
    ...theme,
    customClass: {
      popup: "rounded-2xl border border-borderline",
      confirmButton: "rounded-full px-5 py-2.5 text-sm font-semibold",
      cancelButton: "rounded-full px-5 py-2.5 text-sm font-semibold",
    },
  });
  return result.isConfirmed;
}

export async function showConfirmAlert(options: {
  title: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
}): Promise<boolean> {
  const theme = getThemeColors();
  const result = await Swal.fire({
    icon: "warning",
    title: options.title,
    text: options.text,
    showCancelButton: true,
    confirmButtonText: options.confirmButtonText ?? "Ya, Lanjutkan",
    cancelButtonText: options.cancelButtonText ?? "Batal",
    reverseButtons: true,
    ...theme,
    confirmButtonColor: theme.denyButtonColor,
    customClass: {
      popup: "rounded-2xl border border-borderline",
      confirmButton: "rounded-full px-5 py-2.5 text-sm font-semibold",
      cancelButton: "rounded-full px-5 py-2.5 text-sm font-semibold",
    },
  });
  return result.isConfirmed;
}

export async function confirmDeleteListingDialog(
  title: string,
  code: string
): Promise<"delete" | "sold" | "cancel"> {
  const theme = getThemeColors();
  const result = await Swal.fire({
    icon: "warning",
    title: `Hapus [${code}]?`,
    text: `Anda akan menghapus "${title}". Untuk menjaga SEO (agar link lama tidak menjadi 404), disarankan mengubah status ke "Terjual".`,
    showDenyButton: true,
    showCancelButton: true,
    confirmButtonText: "Ubah ke Terjual (Aman)",
    denyButtonText: "Hapus Permanen",
    cancelButtonText: "Batal",
    ...theme,
    customClass: {
      popup: "rounded-2xl border border-borderline",
      confirmButton: "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold",
      denyButton: "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold",
      cancelButton: "rounded-full px-4 py-2 text-xs sm:text-sm font-semibold",
    },
  });

  if (result.isConfirmed) return "sold";
  if (result.isDenied) return "delete";
  return "cancel";
}
