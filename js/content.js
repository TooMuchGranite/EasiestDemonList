/**
 * Path to directory containing `_list.json` and all levels
 */
const dir = '/data';

/**
 * Fetch and parse one JSON file from the data directory.
 * Resolves to `null` on any network, HTTP or parse failure.
 */
async function fetchJson(file) {
    try {
        const res = await fetch(`${dir}/${file}`);
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

export async function fetchChangelog() {
    return fetchJson('_changelog.json'); // array of { date, text }
}

export async function fetchEditors() {
    return fetchJson('_editors.json');
}

export async function fetchBidailyDemon() {
    const bidaily = await fetchJson('_bidaily.json');
    if (!bidaily?.level) return null;

    const level = await fetchJson(`${bidaily.level}.json`);
    if (!level) return null;

    return {
        path: bidaily.level,
        id: level.id,
        name: level.name,
        author: level.author,
        video: bidaily.video || level.showcase || level.verification || '',
    };
}

let packsRequest = null;

export function fetchPacks() {
    packsRequest ??= fetchJson('_packlist.json').then((packs) => {
        if (!packs) packsRequest = null;
        return packs;
    }); // array of { name, levels, colour }
    return packsRequest;
}

export async function fetchList() {
    // Load pack definitions once
    const packs = await fetchPacks(); // null or array
    const levelToPacks = {};

    (packs ?? []).forEach((pack) => {
        (pack.levels ?? []).forEach((levelId) => {
            (levelToPacks[levelId] ??= []).push({
                name: pack.name,
                colour: pack.colour,
            });
        });
    });

    const list = await fetchJson('_list.json');
    if (!list) {
        console.error('Failed to load list.');
        return null;
    }

    return Promise.all(
        list.map(async (path, rank) => {
            const level = await fetchJson(`${path}.json`);
            if (!level) {
                console.error(`Failed to load level #${rank + 1} ${path}.`);
                return [null, path];
            }
            return [
                {
                    ...level,
                    path,
                    packs: levelToPacks[path] ?? [],
                },
                null,
            ];
        }),
    );
}

export async function fetchPackLevels(packName) {
    const packs = await fetchPacks();
    const pack = packs?.find((p) => p.name === packName);
    if (!pack) return null;

    return Promise.all(
        pack.levels.map(async (path, idx) => {
            const level = await fetchJson(`${path}.json`);
            if (!level) {
                console.error(`Failed to load pack level #${idx + 1}: ${path}.json`);
                return [null, path];
            }
            return [{
                level: {
                    ...level,
                    path,
                },
            }, null];
        }),
    );
}