import { useRoute } from "@/lib/core/navigation/useRoute";
import { useRouter } from "@/lib/core/navigation/useRouter";

export function useSearchParams(): URLSearchParams | null {
	const router = useRouter();
	const route = useRoute();

	if (!router.isReady) {
		return null;
	}

	return route.searchParams;
}
