import Spinner from "./Spinner";

export default function PageLoader() {
    return (
        <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <Spinner size={28} />

                <p className="text-sm text-zinc-400">
                    Loading...
                </p>
            </div>
        </div>
    );
}