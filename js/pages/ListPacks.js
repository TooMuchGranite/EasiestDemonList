import { fetchPacks, fetchPackLevels } from "../content.js";
import { getFontColour, embed } from "../util.js";
import { store } from "../main.js";

import Spinner from "../components/Spinner.js";
import LevelAuthors from "../components/List/LevelAuthors.js";
import CopyId from "../components/List/CopyId.js";
import LevelDescription from "../components/List/LevelDescription.js";

export default {
    components: {
        Spinner,
        LevelAuthors,
        CopyId,
        LevelDescription,
    },
    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>
        <main v-else class="pack-list">

        <div v-if="errors.length" class="surface pack-list__notice">
            <p class="error" v-for="e in errors" :key="e">{{ e }}</p>
        </div>

        <div v-else-if="!packs || packs.length === 0" class="surface pack-list__notice">
            No packs available.
        </div>

        <template v-else>
        <div class="packs-nav">
            <div>
            <button
                @click="switchLevels(i)"
                v-for="(pack, i) in packs"
                :key="pack.name"
                type="button"
                class="type-label-lg"
                :style="{
                background: pack.colour,
                color: getFontColour(pack.colour)
                }"
            >
                <p>{{pack.name}}</p>
            </button>
            </div>
        </div>
            <div class="list-container">
                <div class="list-content">
                    <table class="list" v-if="selectedPackLevels && selectedPackLevels.length">
                        <tr v-for="(level, i) in selectedPackLevels" :key="i">
                            <td class="rank">
                                <p class="type-label-lg">#{{ i + 1 }}</p>
                            </td>
                            <td class="level" :class="{ 'active': selectedLevel == i, 'error': !level || !level[0] }">
                                <button type="button" :style="selectedLevel === i && pack ? { background: pack.colour } : {}" @click="selectedLevel = i">
                                    <span class="type-label-lg">
                                        {{ (level && level[0] && level[0].level && level[0].level.name) ? level[0].level.name : ('Error (' + (level && level[1] ? level[1] : '?') + '.json)') }}
                                    </span>
                                </button>
                            </td>
                        </tr>
                    </table>    
                </div>
            </div>
            <div class="level-container">
                <div class="level-content">
                    <div
                        class="level"
                        v-if="selectedPackLevels
                            && selectedPackLevels[selectedLevel]
                            && selectedPackLevels[selectedLevel][0]
                            && selectedPackLevels[selectedLevel][0].level"
                    >
                        <h1>{{ selectedPackLevels[selectedLevel][0].level.name }}</h1>

                        <LevelAuthors
                        :author="selectedPackLevels[selectedLevel][0].level.author"
                        :creators="selectedPackLevels[selectedLevel][0].level.creators"
                        :verifier="selectedPackLevels[selectedLevel][0].level.verifier"
                        ></LevelAuthors>

                        <div class="level-packs">
                            <div
                                v-for="pack in selectedPackLevels[selectedLevel][0].level.packs"
                                :key="pack.name"
                                class="tag"
                                :style="{ background: pack.colour, color: getFontColour(pack.colour) }"
                            >
                                {{ pack.name }}
                            </div>
                            </div>

                        <iframe
                        class="video"
                        :src="embed(selectedPackLevels[selectedLevel][0].level.showcase)"
                        title="Level showcase video"
                        allowfullscreen
                        ></iframe>

                        <ul class="stats">
                        <li>
                            <div class="type-title-sm">ID</div>
                            <CopyId :value="selectedPackLevels[selectedLevel][0].level.id" :key="selectedPackLevels[selectedLevel][0].level.path"></CopyId>
                        </li>
                        <li>
                            <div class="type-title-sm">Password</div>
                            <p>{{ selectedPackLevels[selectedLevel][0].level.password || 'Free to Copy' }}</p>
                        </li>
                        </ul>
                        <LevelDescription :text="selectedPackLevels[selectedLevel][0].level.description"></LevelDescription>
                    </div>

                    <!-- Only shown when the selected level could not be loaded -->
                    <div v-else class="level" style="height: 100%; justify-content: center; align-items: center;">
                        <p>(ノಠ益ಠ)ノ彡┻━┻</p>
                    </div>
                </div>
            </div>
            <div class="meta-container">
                <div class="meta-content">
                    <div class="meta">
                        <div class="errors" v-show="errors.length > 0">
                            <p class="error" v-for="error of errors" :key="error">{{ error }}</p>
                        </div>
                        <h3>About the packs</h3>
                        <p>
                            These are list packs all chosen by the staff team, each made up of a themed set of levels from the list
                        </p>
                    </div>
                </div>
            </div>
        </template>
        </main>
    `,
    data: () => ({
        packs: [],
        errors: [],
        selected: 0,
        selectedLevel: 0,
        selectedPackLevels: [],
        loading: true,
        store,
    }),
    computed: {
        pack() {
            return this.packs[this.selected];
        },
    },
    async mounted() {
        try {
            this.packs = await fetchPacks();

            if (!this.packs || this.packs.length === 0) {
                this.errors.push("No packs could be loaded (fetchPacks returned empty).");
                return;
            }

            const levels = await fetchPackLevels(this.packs[this.selected].name);

            if (!levels) {
                this.errors.push("Pack levels could not be loaded (fetchPackLevels returned null).");
                return;
            }

            this.selectedPackLevels = levels;
        } catch (e) {
            this.errors.push(`Packs page crashed: ${(e && e.message) ? e.message : e}`);
            console.error(e);
        } finally {
            this.loading = false;
        }
    },
    methods: {
        async switchLevels(i) {
            this.selected = i;
            this.selectedLevel = 0;
            const levels = await fetchPackLevels(this.packs[i].name);

            // Ignore a slow response if another pack was picked in the meantime
            if (this.selected === i) {
                this.selectedPackLevels = levels;
            }
        },
        embed,
        getFontColour,
    },
};