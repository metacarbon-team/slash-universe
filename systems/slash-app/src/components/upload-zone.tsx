"use client";

// UploadZone: a dashed box to drop files on, or click to pick them, like attaching an invoice to a
// bill. The whole box is a label for a hidden file input, so a click, Enter or Space opens the
// picker. Dragging files over it turns it gold. Picked files show under it as UploadZone.File rows.
//
//   <UploadZone.Root accept=".pdf,.jpg,.jpeg,.png" multiple onFilesChange={setFiles}>
//     <UploadZone.Title>Drag or click here to upload</UploadZone.Title>
//     <UploadZone.Description>Only supports .pdf, .jpg, .jpeg, .png</UploadZone.Description>
//   </UploadZone.Root>
//   <UploadZone.File name="figma-invoice-dec.pdf" size={182_400} onRemove={…} />
//
// With no children, the zone shows that title and the accepted types; `icon` on the root swaps the
// title's icon (`<UploadZone.Root icon={Receipt} …>`), as `icon` on UploadZone.Title does in your own.

import { CloudArrowUp, File as FileIcon, FileImage, FilePdf, WarningCircle, X, type Icon as PhosphorIcon } from "@phosphor-icons/react";
import { createContext, useContext, useId, useRef, useState, type ChangeEvent, type ComponentPropsWithoutRef, type DragEvent, type ReactNode } from "react";
import { focusRing, hoverMotion } from "../lib/styles";
import { tv } from "../lib/tv";
import { Spinner } from "./spinner";

export const uploadZoneStyles = tv({
  slots: {
    // Slash's drop zone: a dashed hairline over the subtle wash, 10px corners, 20px in.
    root: [
      "group/upload relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed p-5 text-center",
      "border-neutral-normal-default bg-interactive-neutral-subtle-default",
      "hover:border-neutral-normal-hover hover:bg-interactive-neutral-subtle-hover",
      hoverMotion,
      "has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-focus",
      "data-dragging:border-accent-bold-default data-dragging:bg-interactive-accent-normal-default",
      "data-disabled:cursor-not-allowed data-disabled:border-neutral-normal-disabled data-disabled:bg-interactive-neutral-subtle-disabled",
    ],
    input: "sr-only",
    title: [
      "flex items-center gap-1.5 typography-body-medium text-neutral-prominent-default [&_svg]:size-icons-md [&_svg]:shrink-0",
      "group-data-disabled/upload:text-neutral-normal-disabled",
    ],
    description: "typography-caption-regular text-neutral-normal-default group-data-disabled/upload:text-neutral-subtle-disabled",
    // A picked file: its type's icon, its name and size, and a remove button.
    file: "flex min-w-0 items-center gap-2 rounded-md border border-neutral-normal-default bg-neutral-subtle-default py-2 ps-2.5 pe-2 shadow-sm",
    fileIcon: "flex shrink-0 text-neutral-normal-default [&_svg]:size-icons-md",
    fileText: "flex min-w-0 flex-1 flex-col",
    fileName: "truncate typography-body-medium text-neutral-prominent-default",
    fileMeta: "flex items-center gap-1 typography-caption-regular text-neutral-normal-default [&_svg]:size-icons-sm",
    remove: [
      "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-neutral-normal-default [&_svg]:size-icons-sm",
      "hover:bg-interactive-neutral-normal-hover hover:text-neutral-prominent-default",
      hoverMotion,
      focusRing,
    ],
  },
  variants: {
    error: { true: { file: "border-danger-bold-default", fileMeta: "text-danger-normal-default" } },
  },
});

const UploadZoneContext = createContext<{ accept?: string; icon?: PhosphorIcon | null }>({});

export type UploadZoneRootProps = Omit<ComponentPropsWithoutRef<"label">, "onChange" | "onDrop"> & {
  /** The file types it takes, as the file input's `accept`: `.pdf,.jpg` or `image/*`. Dropped files of other types are left out. */
  accept?: string;
  /** Take more than one file at a time. */
  multiple?: boolean;
  disabled?: boolean;
  /** The files picked or dropped, each time. */
  onFilesChange?: (files: File[]) => void;
  /** The file input's name, to send the files with a form. */
  name?: string;
  /** With no children, the icon before "Drag or click here to upload". CloudArrowUp by default; `null` for none. */
  icon?: PhosphorIcon | null;
};

/** Whether a file matches an `accept` list: extensions, exact types, or `type/*`. */
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

/** The zone: a label over a hidden file input. Its children are the text; with none, it says what to do and what it takes. */
function Root({ accept, multiple, disabled, onFilesChange, name, icon, id, className, children, ...props }: UploadZoneRootProps) {
  const auto = useId();
  const inputId = id ?? auto;
  const [dragging, setDragging] = useState(false);
  // Enter and leave fire for every child the pointer crosses; count them, so it doesn't flicker.
  const depth = useRef(0);

  const take = (list: FileList | null) => {
    const files = [...(list ?? [])].filter((f) => accepts(f, accept));
    if (files.length) onFilesChange?.(multiple ? files : files.slice(0, 1));
  };
  const onDragEnter = (e: DragEvent) => {
    if (disabled) return;
    e.preventDefault();
    depth.current += 1;
    setDragging(true);
  };
  const onDragLeave = () => {
    depth.current = Math.max(0, depth.current - 1);
    if (depth.current === 0) setDragging(false);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setDragging(false);
    if (!disabled) take(e.dataTransfer.files);
  };

  return (
    <UploadZoneContext.Provider value={{ accept, icon }}>
      <label
        htmlFor={inputId}
        data-dragging={dragging ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onDragEnter={onDragEnter}
        onDragOver={(e) => !disabled && e.preventDefault()}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={uploadZoneStyles().root({ className })}
        {...props}
      >
        {children ?? <DefaultContent />}
        <input
          id={inputId}
          type="file"
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className={uploadZoneStyles().input()}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            take(e.target.files);
            // So picking the same file again still reports it.
            e.target.value = "";
          }}
        />
      </label>
    </UploadZoneContext.Provider>
  );
}

/** What the zone says with no children: the title and the accepted types. */
function DefaultContent() {
  const { accept, icon } = useContext(UploadZoneContext);
  return (
    <>
      {/* undefined keeps Title's own default; null drops the icon. */}
      <Title icon={icon === undefined ? CloudArrowUp : icon}>Drag or click here to upload</Title>
      {accept ? <Description>Only supports {accept.split(",").map((t) => t.trim()).join(", ")}</Description> : null}
    </>
  );
}

export type UploadZoneTitleProps = ComponentPropsWithoutRef<"p"> & {
  /** The icon before it. CloudArrowUp by default; `null` for none. */
  icon?: PhosphorIcon | null;
};

/** What to do, with the upload icon: Drag or click here to upload. */
function Title({ icon: Shown = CloudArrowUp, className, children, ...props }: UploadZoneTitleProps) {
  return (
    <p className={uploadZoneStyles().title({ className })} {...props}>
      {Shown ? <Shown aria-hidden /> : null}
      {children}
    </p>
  );
}

/** What it takes, like the types and a size limit. */
function Description({ className, ...props }: ComponentPropsWithoutRef<"p">) {
  return <p className={uploadZoneStyles().description({ className })} {...props} />;
}

/** 182400 → 178 KB. */
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const ICONS: [RegExp, PhosphorIcon][] = [
  [/\.pdf$/i, FilePdf],
  [/\.(png|jpe?g|gif|webp|heic|svg)$/i, FileImage],
];

export type UploadZoneFileProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  /** The file's name; its extension picks the icon. */
  name: string;
  /** In bytes, shown as KB or MB. */
  size?: number;
  /** Uploading shows a spinner in place of the size. */
  uploading?: boolean;
  /** Why it failed, in place of the size, in danger. */
  error?: ReactNode;
  /** Shows the remove button. */
  onRemove?: () => void;
};

/** A picked file: its icon, name and size, and a button to remove it. */
function FileRow({ name, size, uploading, error, onRemove, className, ...props }: UploadZoneFileProps) {
  const s = uploadZoneStyles({ error: Boolean(error) });
  const Shown = ICONS.find(([re]) => re.test(name))?.[1] ?? FileIcon;
  return (
    <div className={s.file({ className })} aria-busy={uploading || undefined} {...props}>
      <span className={s.fileIcon()}>
        <Shown aria-hidden />
      </span>
      <span className={s.fileText()}>
        <span className={s.fileName()}>{name}</span>
        {error ? (
          <span className={s.fileMeta()}>
            <WarningCircle aria-hidden weight="fill" />
            {error}
          </span>
        ) : uploading ? (
          <span className={s.fileMeta()}>
            <Spinner size="sm" aria-hidden />
            Uploading
          </span>
        ) : size != null ? (
          <span className={s.fileMeta()}>{formatSize(size)}</span>
        ) : null}
      </span>
      {onRemove ? (
        <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className={s.remove()}>
          <X aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

/** The upload zone, as compound parts. */
export const UploadZone = { Root, Title, Description, File: FileRow };
