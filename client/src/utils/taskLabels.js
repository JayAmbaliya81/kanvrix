const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

export function getLabelId(label) {
    const value =
        typeof label === "string"
            ? label
            : label?._id;

    if (
        typeof value !== "string" ||
        !OBJECT_ID_REGEX.test(value)
    ) {
        return null;
    }

    return value.toLowerCase();
}

export function getTaskLabelIds(labels = []) {
    if (!Array.isArray(labels)) {
        return [];
    }

    return [
        ...new Set(
            labels
                .map(getLabelId)
                .filter(Boolean),
        ),
    ];
}

export function createLabelLookup(labels = []) {
    const lookup = new Map();

    for (const label of labels) {
        const id = getLabelId(label);

        if (id) {
            lookup.set(id, label);
        }
    }

    return lookup;
}

export function resolveTaskLabels(
    labels = [],
    labelLookup,
) {
    if (!Array.isArray(labels)) {
        return [];
    }

    const resolved = [];
    const seen = new Set();

    for (const label of labels) {
        const id = getLabelId(label);

        if (!id || seen.has(id)) {
            continue;
        }

        seen.add(id);

        if (labelLookup instanceof Map) {
            const document = labelLookup.get(id);

            if (document) {
                resolved.push(document);
            }

            continue;
        }

        if (
            typeof label === "object" &&
            typeof label.name === "string"
        ) {
            resolved.push(label);
        }
    }

    return resolved;
}

export function areLabelSelectionsEqual(
    first = [],
    second = [],
) {
    const firstIds = getTaskLabelIds(first);
    const secondIds = getTaskLabelIds(second);

    if (firstIds.length !== secondIds.length) {
        return false;
    }

    const secondSet = new Set(secondIds);

    return firstIds.every((id) =>
        secondSet.has(id),
    );
}