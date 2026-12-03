<script setup lang="ts">
import { onMounted } from "vue";
import { PERF_READY_EVENT } from "../../ready";
import {
    ATTRIBUTE_ROWS,
    BUTTON_COLORS,
    BUTTON_VARIANTS,
    CODE_SAMPLES,
    EVENT_ROWS,
    MATRIX_DESCRIPTIONS,
    MATRIX_STATES,
    PAGE_DESCRIPTION,
    PAGE_TITLE,
    PART_ROWS,
    PASSIVE_ROWS,
    SIDEBAR_GROUPS,
    SLOT_ROWS,
    VARIABLE_ROWS,
} from "../../scenarios/docs-button";
import ApiTable from "./ApiTable.vue";
import CodeBlock from "./CodeBlock.vue";

const MATRIX_LABELS = { default: "Looks and colors", disabled: "Disabled state", loading: "Loading state" } as const;

onMounted(() => window.dispatchEvent(new Event(PERF_READY_EVENT)));
</script>

<template>
    <header class="site-header"><a href="#">Kallisto</a><a href="#">Docs</a><a href="#">Components</a></header>
    <div class="layout">
        <nav class="sidebar">
            <section v-for="group in SIDEBAR_GROUPS" :key="group.label">
                <h3>{{ group.label }}</h3>
                <ul>
                    <li v-for="item in group.items" :key="item"><a href="#">{{ item }}</a></li>
                </ul>
            </section>
        </nav>
        <main class="content">
            <h1>{{ PAGE_TITLE }}</h1>
            <p>{{ PAGE_DESCRIPTION }}</p>
            <div class="cluster">
                <button class="button" type="button" data-color="primary">Save</button>
                <button class="button" type="button" data-variant="border">Cancel</button>
            </div>
            <CodeBlock :sample="CODE_SAMPLES[0]!" />
            <section id="import"><h2>Import</h2><CodeBlock :sample="CODE_SAMPLES[1]!" /></section>
            <section id="attributes">
                <h2>Attributes</h2>
                <ApiTable :headers="['Name', 'Values', 'Default', 'Description']">
                    <tr v-for="row in ATTRIBUTE_ROWS" :key="row.name">
                        <td><code>{{ row.name }}</code></td>
                        <td><template v-for="value in row.values ? row.values.split(', ') : []" :key="value"><code>{{ value }}</code> </template></td>
                        <td><code v-if="row.defaultValue">{{ row.defaultValue }}</code></td>
                        <td>{{ row.description }}</td>
                    </tr>
                </ApiTable>
            </section>
            <section id="slots">
                <h2>Slots</h2>
                <ApiTable :headers="['Name', 'Description']">
                    <tr v-for="row in SLOT_ROWS" :key="row.name"><td><code>{{ row.name }}</code></td><td>{{ row.description }}</td></tr>
                </ApiTable>
            </section>
            <section id="parts">
                <h2>Parts</h2>
                <ApiTable :headers="['Name', 'Description']">
                    <tr v-for="row in PART_ROWS" :key="row.name"><td><code>{{ row.name }}</code></td><td>{{ row.description }}</td></tr>
                </ApiTable>
            </section>
            <section id="usage">
                <h2>Usage</h2>
                <section v-for="(state, stateIndex) in MATRIX_STATES" :id="state" :key="state">
                    <h3>{{ MATRIX_LABELS[state] }}</h3>
                    <p>{{ MATRIX_DESCRIPTIONS[state] }}</p>
                    <ApiTable :headers="['', ...BUTTON_COLORS.map((color) => `<code>${color}</code>`)]">
                        <tr v-for="variant in BUTTON_VARIANTS" :key="variant">
                            <td><code>{{ variant }}</code></td>
                            <td v-for="color in BUTTON_COLORS" :key="color">
                                <button
                                    class="button"
                                    type="button"
                                    data-perf-item
                                    :data-variant="variant"
                                    :data-color="color"
                                    :disabled="state === 'disabled'"
                                    :data-loading="state === 'loading' ? '' : undefined"
                                    :aria-busy="state === 'loading' ? 'true' : undefined"
                                >Button</button>
                            </td>
                        </tr>
                    </ApiTable>
                    <CodeBlock :sample="CODE_SAMPLES[2 + stateIndex]!" />
                </section>
                <section id="form">
                    <h3>Type and form</h3>
                    <p><code>submit</code> and <code>reset</code> act on the enclosing form.</p>
                    <form id="demo" class="cluster">
                        <button class="button" type="submit" data-color="primary">Send</button>
                        <button class="button" type="reset">Clear</button>
                    </form>
                    <CodeBlock :sample="CODE_SAMPLES[5]!" />
                </section>
            </section>
            <section id="events">
                <h2>Events</h2>
                <ApiTable :headers="['Name', 'Detail', 'Cancel effect', 'Description']">
                    <tr v-for="row in EVENT_ROWS" :key="row.name">
                        <td><code>{{ row.name }}</code></td>
                        <td><code>{{ row.detail }}</code></td>
                        <td>{{ row.cancelEffect }}</td>
                        <td>{{ row.description }}</td>
                    </tr>
                </ApiTable>
                <CodeBlock :sample="CODE_SAMPLES[6]!" />
            </section>
            <section id="passive">
                <h2>Passive behavior</h2>
                <ApiTable :headers="['Behavior', 'Active', 'Passive']">
                    <tr v-for="row in PASSIVE_ROWS" :key="row.behavior"><td>{{ row.behavior }}</td><td>{{ row.active }}</td><td>{{ row.passive }}</td></tr>
                </ApiTable>
                <CodeBlock :sample="CODE_SAMPLES[7]!" />
            </section>
            <section id="variables">
                <h2>Variables</h2>
                <ApiTable :headers="['Name', 'Default', 'Description']">
                    <tr v-for="row in VARIABLE_ROWS" :key="row.name">
                        <td><code>{{ row.name }}</code></td>
                        <td><code>{{ row.defaultValue }}</code></td>
                        <td>{{ row.description }}</td>
                    </tr>
                </ApiTable>
                <CodeBlock :sample="CODE_SAMPLES[8]!" />
            </section>
            <hr>
        </main>
    </div>
</template>
