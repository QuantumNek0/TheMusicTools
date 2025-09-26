import {
    Chord,
    newChord,
    NUMBER_NOTES

} from './music.js';

import { getScaleChords, DropdownOption, keyOptions, ChordOptions } from './theory.js';

// DOM variables
var pad_chords: Chord[] = [];

// DOM elements
const html_loadingText = document.getElementById("load-text");
const html_loadingOverlay = document.getElementById("loading");
const html_flipOverlay = document.getElementById("flip-request");
const html_key_dropdown = document.getElementById("key-dropdown");
const html_chord_dropdown = document.getElementById("chord-dropdown");
const html_accordions = document.getElementsByClassName("accordion");

// screen size query
var media_query = window.matchMedia("(max-width: 380px)");

class TrackProgress {
    private resolvedPromises: number;
    private totalPromises: number;

    private updateProgress(progress: number) {
        html_loadingText.innerText = `Loading sounds ${Math.round(progress)}%`;
    }

    public constructor(number_promises: number) {
        this.resolvedPromises = 0;
        this.totalPromises = number_promises;
        this.reset();
    }

    public async trackProgress(promise: Promise<any>) {
        await promise;
        this.resolvedPromises++;
        this.updateProgress((this.resolvedPromises / this.totalPromises) * 100);
    }

    public reset() {
        this.updateProgress(0);
    }
}

async function initDropdowns() {

    const key_zone = document.querySelectorAll(".key-selector");
    const key_dropdown = await createKeyDropdown(html_key_dropdown, keyOptions);

    key_zone[0].appendChild(key_dropdown);

    const pad_zones = document.querySelectorAll(".pad-zone");
    for (const [id, pad_zone] of pad_zones.entries()) {

        const chord_dropdown = await createChordDropdown(html_chord_dropdown, ChordOptions, id + 1);
        pad_zone.prepend(chord_dropdown);
    }
}

async function createKeyDropdown(dropdown: HTMLElement, options: DropdownOption[]): Promise<HTMLElement> {

    const aux_dropdown = dropdown.cloneNode(true) as HTMLElement;
    aux_dropdown.id = "key";
    aux_dropdown.style.display = "block";

    const dropdown_menu = aux_dropdown.querySelector(".dropdown-menu");

    let values: {item: HTMLElement, submenu: HTMLUListElement};
    options.forEach(option => {

        values = addSubmenu(option.root);
        const rootItem = values.item;
        const submenu1 = values.submenu;

        option.accidental.forEach(accidental => {
        
            values = addSubmenu(option.root + accidental);
            const accidentalItem = values.item;
            const submenu2 = values.submenu;

            option.type.forEach(type => {
                
                const typeItem = addKeyOption(option.root + accidental + type);
                submenu2.appendChild(typeItem);
            });
            accidentalItem.appendChild(submenu2);
            submenu1.appendChild(accidentalItem);
        });
        rootItem.appendChild(submenu1);
        dropdown_menu.appendChild(rootItem);
    });

    return aux_dropdown;
}

async function createChordDropdown(dropdown: HTMLElement, options: DropdownOption[], id: number): Promise<HTMLElement> {

    const aux_dropdown = dropdown.cloneNode(true) as HTMLElement;
    aux_dropdown.id = "Chord" + id;
    aux_dropdown.style.display = "block";

    const dropdown_menu = aux_dropdown.querySelector(".dropdown-menu");

    let values: {item: HTMLElement, submenu: HTMLUListElement};
    options.forEach(option => {

        values = addSubmenu(option.root);
        const rootItem = values.item;
        const submenu1 = values.submenu;

        option.accidental.forEach(accidental => {
        
            values = addSubmenu(option.root + accidental);
            const accidentalItem = values.item;
            const submenu2 = values.submenu;

            option.type.forEach(type => {
                
                values = addSubmenu(option.root + accidental + type);
                const typeItem = values.item;
                const submenu3 = values.submenu;

                option.extension.forEach(extension => {

                    values = addSubmenu(option.root + accidental + type + extension);
                    const extensionItem = values.item;
                    const submenu4 = values.submenu;

                    option.octave.forEach(octave => {

                        const octaveItem = addChordOption(id, option.root + accidental + type + extension + ' ' + octave);
                        submenu4.appendChild(octaveItem);
                    });
                    extensionItem.appendChild(submenu4);
                    submenu3.appendChild(extensionItem);
                });
                typeItem.appendChild(submenu3);
                submenu2.appendChild(typeItem);
            });
            accidentalItem.appendChild(submenu2);
            submenu1.appendChild(accidentalItem);
        });
        rootItem.appendChild(submenu1);
        dropdown_menu.appendChild(rootItem);
    });

    return aux_dropdown;
}

function addSubmenu(textContent: string): {item: HTMLElement, submenu: HTMLUListElement} {
        const item = document.createElement("li");
        item.classList.add("dropdown-submenu");

        const itemLink = document.createElement("a");
        itemLink.classList.add("test");
        itemLink.href = "#";
        itemLink.textContent = textContent;
        item.appendChild(itemLink);

        const submenu = document.createElement("ul");
        submenu.classList.add("dropdown-menu");

        return {item, submenu};
}

function addKeyOption(key: string): HTMLElement {
    const item = document.createElement("li");
    const itemLink = document.createElement("a");

    itemLink.href = "#";
    itemLink.textContent = key;
    itemLink.onclick = () => updateKey(key);
    item.appendChild(itemLink);

    return item;
}

function addChordOption(pad_number: number, new_chord: string): HTMLElement {
    const item = document.createElement("li");
    const itemLink = document.createElement("a");

    itemLink.href = "#";
    itemLink.textContent = new_chord;
    itemLink.onclick = () => updateChord(pad_number, new_chord);
    item.appendChild(itemLink);

    return item;
}

async function updateChord(pad_number: number, new_chord: string, load_screen = true) {

    if (load_screen) {
        showLoadScreen(true);

        const current_chord = document.getElementById("Chord" + pad_number);
        // current_chord.innerHTML = new_chord;

        const button = current_chord.querySelector("button");
        button.textContent = new_chord;

        const chord = newChord(new_chord)
        await chord.initAudio();

        pad_chords[pad_number - 1] = chord;
        showLoadScreen(false);

    } else {

        const current_chord = document.getElementById("Chord" + pad_number);
        // current_chord.innerHTML = new_chord;

        const button = current_chord.querySelector("button");
        button.textContent = new_chord;

        const chord = newChord(new_chord)
        // await chord.initAudio();

        pad_chords[pad_number - 1] = chord;
    }
}

async function updateKey(new_key: string) {

    showLoadScreen(true);
    const current_key = document.getElementById("key");
    // current_key.innerHTML = new_key;

    const button = current_key.querySelector("button");
    button.textContent = new_key;

    const key_chords = getScaleChords(new_key);

    for (let i = 0; i < NUMBER_NOTES; i++) {

        const chord_name = key_chords[i] + " 3";
        await updateChord(i + 1, chord_name, false);
    }

    const t = new TrackProgress(NUMBER_NOTES);
    
    const audioPromises = pad_chords.map(chord =>
        t.trackProgress(chord.initAudio())
    );
    await Promise.all(audioPromises);
    // await Promise.all(pad_chords.map(chord => chord.initAudio()));

    showLoadScreen(false);
}

function playPad(pad_number: number) {

    pad_chords[pad_number - 1].play();
}

function showLoadScreen(display: boolean) {
    
    if (display) {
        html_loadingOverlay.style.display = "block";
        html_flipOverlay.style.display = "none"

    } else {
        html_loadingOverlay.style.display = "none";

        if (media_query.matches)
            html_flipOverlay.style.display = "block"
    }
}

function requestFlip(query: MediaQueryList) {
    if (query.matches) { // screen size matches (380px or smaller)

        html_flipOverlay.style.display = "block"
    } else {
        html_flipOverlay.style.display = "none"
    }
}
requestFlip(media_query);

(window as any).updateChord = updateChord;
(window as any).updateKey = updateKey;
(window as any).playPad = playPad;

// Ensure innitBuffer is called after the DOM is fully loaded
document.addEventListener('DOMContentLoaded', async (event) => {
    await initDropdowns();
    await updateKey("C");
});

var i: number;
for (i = 0; i < html_accordions.length; i++) {
    html_accordions[i].addEventListener("click", function() {
      this.classList.toggle("active");
  
      var panel = this.nextElementSibling;
      if (panel.style.display === "block") {
        panel.style.display = "none";
      } else {
        panel.style.display = "block";
      }
    });
} 

media_query.addEventListener("change", function() {
    requestFlip(media_query);
});
