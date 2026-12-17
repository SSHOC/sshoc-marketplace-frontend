// @vitest-environment node

/** Must be imported before `@/data/sshoc/api/item`, because of circular imports. */
import "@/config/sshoc.config";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import * as dataset from "@/data/sshoc/api/dataset";
import * as publication from "@/data/sshoc/api/publication";
import * as tool from "@/data/sshoc/api/tool-or-service";
import * as trainingMaterial from "@/data/sshoc/api/training-material";
import * as workflow from "@/data/sshoc/api/workflow";
import * as step from "@/data/sshoc/api/workflow-step";

const fetch = vi.fn(async (_request: Request) => Response.json({}));

function getSentRequest() {
	const request = fetch.mock.calls[0]![0];
	return { request, url: new URL(request.url) };
}

beforeEach(() => {
	fetch.mockClear();
	vi.stubGlobal("fetch", fetch);
});

afterEach(() => vi.unstubAllGlobals());

const body = { label: "Label", description: "Description" };

describe.each([
	{
		pathname: "/api/datasets",
		update: dataset.updateDataset,
		getHistory: dataset.getDatasetHistory,
		merge: dataset.mergeDatasets,
		commit: dataset.commitDraftDataset,
		revert: dataset.revertDatasetToVersion,
	},
	{
		pathname: "/api/publications",
		update: publication.updatePublication,
		getHistory: publication.getPublicationHistory,
		merge: publication.mergePublications,
		commit: publication.commitDraftPublication,
		revert: publication.revertPublicationToVersion,
	},
	{
		pathname: "/api/tools-services",
		update: tool.updateTool,
		getHistory: tool.getToolHistory,
		merge: tool.mergeTools,
		commit: tool.commitDraftTool,
		revert: tool.revertToolToVersion,
	},
	{
		pathname: "/api/training-materials",
		update: trainingMaterial.updateTrainingMaterial,
		getHistory: trainingMaterial.getTrainingMaterialHistory,
		merge: trainingMaterial.mergeTrainingMaterials,
		commit: trainingMaterial.commitDraftTrainingMaterial,
		revert: trainingMaterial.revertTrainingMaterialToVersion,
	},
	{
		pathname: "/api/workflows",
		update: workflow.updateWorkflow,
		getHistory: workflow.getWorkflowHistory,
		merge: workflow.mergeWorkflows,
		commit: workflow.commitDraftWorkflow,
		revert: workflow.revertWorkflowToVersion,
	},
])("$pathname requests", ({ pathname, update, getHistory, merge, commit, revert }) => {
	it("updates drafts", async () => {
		await update({ persistentId: "a", draft: true }, body);
		const { request, url } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(url.pathname).toBe(`${pathname}/a`);
		expect(url.search).toBe("?draft=true");
		expect(await request.json()).toEqual(body);
	});

	it("requests the history including versions which are not approved", async () => {
		await getHistory({ persistentId: "a", approved: false });
		const { url } = getSentRequest();
		expect(url.pathname).toBe(`${pathname}/a/history`);
		expect(url.search).toBe("?approved=false");
	});

	it("sends the items to merge", async () => {
		await merge({ with: ["a", "b"] }, body);
		const { request, url } = getSentRequest();
		expect(request.method).toBe("POST");
		expect(url.pathname).toBe(`${pathname}/merge`);
		expect(url.searchParams.getAll("with")).toEqual(["a", "b"]);
	});

	it("commits drafts, and reverts to versions", async () => {
		await commit({ persistentId: "a" });
		await revert({ persistentId: "a", versionId: 1 });
		const sent = fetch.mock.calls.map(([request]) => {
			return [request.method, new URL(request.url).pathname];
		});
		expect(sent).toEqual([
			["POST", `${pathname}/a/commit`],
			["PUT", `${pathname}/a/versions/1/revert`],
		]);
	});
});

/** Workflow and step ids have different param names in the api client. */
describe("workflow step requests", () => {
	const ids = { persistentId: "workflow", stepPersistentId: "step" };

	it("updates steps of a workflow", async () => {
		await step.updateWorkflowStep({ ...ids, draft: true }, { ...body, stepNo: 2 });
		const { request, url } = getSentRequest();
		expect(request.method).toBe("PUT");
		expect(url.pathname).toBe("/api/workflows/workflow/steps/step");
		expect(url.search).toBe("?draft=true");
		expect(await request.json()).toEqual({ ...body, stepNo: 2 });
	});

	it("creates steps, and substeps", async () => {
		await step.createWorkflowStep({ persistentId: "workflow", draft: true }, body);
		await step.createWorkflowSubStep({ ...ids, draft: true }, body);
		const sent = fetch.mock.calls.map(([request]) => {
			const { pathname, search } = new URL(request.url);
			return [request.method, pathname + search];
		});
		expect(sent).toEqual([
			["POST", "/api/workflows/workflow/steps?draft=true"],
			["POST", "/api/workflows/workflow/steps/step/steps?draft=true"],
		]);
	});

	it("compares a version of a step", async () => {
		await step.getWorkflowStepVersionDiff({ ...ids, stepVersionId: 1, with: "other" });
		const { url } = getSentRequest();
		expect(url.pathname).toBe("/api/workflows/workflow/steps/step/versions/1/diff");
		expect(url.search).toBe("?with=other");
	});
});

describe("item dates", () => {
	it("sends dates as iso strings", async () => {
		await dataset.createDataset({}, { ...body, dateCreated: "2024-01-02" });
		const { request } = getSentRequest();
		expect(await request.json()).toEqual({ ...body, dateCreated: "2024-01-02T00:00:00.000Z" });
	});

	it("rejects invalid dates", async () => {
		const create = dataset.createDataset({}, { ...body, dateCreated: "2024-13-45" });
		await expect(create).rejects.toThrow();
		expect(fetch).not.toHaveBeenCalled();
	});
});
