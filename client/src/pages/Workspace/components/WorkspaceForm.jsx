// import Button from "@/components/ui/Button";
// import Input from "@/components/ui/Input";

// export default function WorkspaceForm({
//     register,
//     errors,
//     setValue,
//     onSubmit,
//     isSubmitting,
// }) {
//     return (
//         <form
//             onSubmit={onSubmit}
//             className="space-y-5"
//         >
//             <Input
//                 label="Workspace Name"
//                 error={errors.name?.message}
//                 {...register("name")}
//             />

//             <Input
//                 label="Slug"
//                 error={errors.slug?.message}
//                 {...register("slug")}
//             />

//             <textarea
//                 {...register("description")}
//                 rows={4}
//                 className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
//                 placeholder="Description"
//             />

//             <Input
//                 type="color"
//                 {...register("color")}
//             />

//             <select
//                 {...register("visibility")}
//                 className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
//             >
//                 <option value="PRIVATE">
//                     PRIVATE
//                 </option>

//                 <option value="PUBLIC">
//                     PUBLIC
//                 </option>
//             </select>

//             <input
//                 type="file"
//                 accept="image/*"
//                 onChange={(e) =>
//                     setValue(
//                         "icon",
//                         e.target.files?.[0],
//                     )
//                 }
//             />

//             <Button
//                 type="submit"
//                 loading={isSubmitting}
//             >
//                 Save Workspace
//             </Button>
//         </form>
//     );
// }

import { Link } from "react-router-dom";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function WorkspaceForm({ register, errors, setValue, onSubmit, isSubmitting, cancelUrl, submitLabel = "Save workspace" }) {
    const errorText = name => errors[name]?.message && <p role="alert" className="mt-1 text-xs text-zinc-300">{errors[name].message}</p>;
    const fieldClass = "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-zinc-500";
    return <form onSubmit={onSubmit} className="space-y-5">
        <fieldset disabled={isSubmitting} className="space-y-5 disabled:opacity-70">
            <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 sm:p-6">
                <div><h2 className="text-lg font-semibold">General information</h2><p className="mt-1 text-sm text-zinc-400">Give your workspace a recognizable name and description.</p></div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div><label htmlFor="workspace-name" className="mb-2 block text-sm font-medium">Workspace name</label><Input id="workspace-name" placeholder="e.g. Product team" error={!!errors.name} {...register("name")} />{errorText("name")}</div>
                    <div><label htmlFor="workspace-slug" className="mb-2 block text-sm font-medium">Slug</label><Input id="workspace-slug" placeholder="product-team" error={!!errors.slug} {...register("slug")} />{errorText("slug")}<p className="mt-1 text-xs text-zinc-500">A short identifier for your workspace.</p></div>
                </div>
                <div><label htmlFor="workspace-description" className="mb-2 block text-sm font-medium">Description</label><textarea id="workspace-description" {...register("description")} rows={4} className={fieldClass + " resize-y"} placeholder="What is this workspace for?" />{errorText("description")}</div>
            </section>
            <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900/30 p-5 sm:p-6">
                <div><h2 className="text-lg font-semibold">Appearance & access</h2><p className="mt-1 text-sm text-zinc-400">Customize the workspace identity and visibility.</p></div>
                <div className="grid gap-5 sm:grid-cols-2"><div><label htmlFor="workspace-color" className="mb-2 block text-sm font-medium">Workspace color</label><input id="workspace-color" type="color" {...register("color")} className="h-11 w-full cursor-pointer rounded-lg border border-zinc-700 bg-zinc-950 p-1.5" />{errorText("color")}</div><div><label htmlFor="workspace-visibility" className="mb-2 block text-sm font-medium">Visibility</label><select id="workspace-visibility" {...register("visibility")} className={fieldClass}><option value="PRIVATE">Private</option><option value="PUBLIC">Public</option></select>{errorText("visibility")}</div></div>
                <div><label htmlFor="workspace-icon" className="mb-2 block text-sm font-medium">Workspace icon</label><div className="rounded-lg border border-dashed border-zinc-700 p-4"><input id="workspace-icon" type="file" accept="image/*" onChange={e => setValue("icon", e.target.files?.[0], {shouldDirty:true, shouldValidate:true})} className="block w-full text-sm text-zinc-400 file:mr-3 file:rounded-md file:border-0 file:bg-zinc-800 file:px-3 file:py-2 file:text-sm file:text-zinc-100 hover:file:bg-zinc-700" /><p className="mt-2 text-xs text-zinc-500">Choose an image for your workspace.</p></div>{errorText("icon")}</div>
            </section>
        </fieldset>
        <div className="flex flex-col-reverse gap-3 border-t border-zinc-800 pt-5 sm:flex-row sm:justify-end">{cancelUrl && <Link to={cancelUrl} className="rounded-lg border border-zinc-700 px-4 py-2 text-center text-sm hover:bg-zinc-800">Cancel</Link>}<Button type="submit" loading={isSubmitting}>{submitLabel}</Button></div>
    </form>;
}
