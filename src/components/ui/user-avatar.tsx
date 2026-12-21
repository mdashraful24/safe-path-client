import { cva, type VariantProps } from "class-variance-authority";
import Image from "next/image";
import { cn } from "@/lib/utils";

const userAvatarVariants = cva(
  "shrink-0 bg-linear-to-br from-slate-800 to-slate-950 text-white",
  {
    variants: {
      variant: {
        header:
          "size-9 rounded-full text-xl font-semibold dark:from-slate-100 dark:to-slate-400 dark:text-black",
        sidebar: "size-9 rounded-lg",
        "mobile-menu": "size-9 rounded-full",
        profile:
          "size-22 rounded-2xl text-3xl font-bold ring-4 ring-white dark:ring-slate-900",
      },
    },
    defaultVariants: {
      variant: "header",
    },
  },
);

type UserAvatarProps = VariantProps<typeof userAvatarVariants> & {
  name: string;
  imageUrl?: string | null;
  className?: string;
};

export default function UserAvatar({
  name,
  imageUrl,
  variant = "header",
  className,
}: UserAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "U";
  const avatarClassName = cn(userAvatarVariants({ variant, className }));

  if (imageUrl) {
    return (
      <Image
        src={imageUrl}
        alt={name}
        width={96}
        height={96}
        className={cn("object-cover", avatarClassName)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex select-none items-center justify-center font-bold",
        avatarClassName,
      )}
    >
      {initial}
    </div>
  );
}

export { userAvatarVariants };
