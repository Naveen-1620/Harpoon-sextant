"use strict";

const PHASE_FILES = [
  "phase1-alignment.json",
  "phase2-mirror-connection.json",
  "phase3-basic-winch-control.json",
  "phase4-moving-cloud-shoals.json",
  "phase5-first-navigation-challenge.json",
  "phase6-multiple-sextants.json",
  "phase7-narrow-sea-lane.json",
  "phase8-unstable-tether.json",
  "phase9-drifting-fog.json",
  "phase10-double-mirror-challenge.json"
];

const PROGRESS_KEY = "harpoon-sextant-progress-v1";
const elements = {};
const state = {
  levels: [],
  activeLevel: null,
  activeLevelIndex: 0,
  completedSteps: loadProgress(),
  mirrorState: {},
  selectedMirrorId: null,
  selectedSystemId: null,
  winchPosition: 0,
  winchHeld: false,
  heldAssemblies: {},
  routeConfirmed: false,
  actionLog: [],
  levelStartedAt: Date.now(),
  fogTimer: null
};

document.addEventListener("DOMContentLoaded", initialize);

async function initialize() {
  cacheElements();
  bindStaticEvents();

  try {
    const levels = await Promise.all(PHASE_FILES.map(loadLevel));
    state.levels = levels;
    renderNavigation();
    openLevel(0);
    elements.restartButton.disabled = false;
  } catch (error) {
    console.error("Unable to load the navigation levels.", error);
    showError(`Could not load the level files. ${error.message} Make sure the site is served over HTTP and all phase JSON files are present.`);
  }
}

function cacheElements() {
  const ids = [
    "phase-list",
    "phase-count",
    "breadcrumb-phase",
    "restart-button",
    "app-error",
    "level-number",
    "level-difficulty",
    "level-title",
    "level-summary",
    "sea-scene",
    "route-status",
    "scene-phase-label",
    "scene-nodes",
    "scene-mirrors",
    "shoal-layer",
    "fog-layer",
    "light-beam",
    "sextant-readout",
    "mirror-readout",
    "visibility-readout",
    "objective-count",
    "objective-list",
    "checkpoint-progress",
    "tutorial-list",
    "completion-banner",
    "control-list",
    "system-status",
    "activity-log"
  ];

  for (const id of ids) {
    elements[id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())] = document.getElementById(id);
  }
}

function bindStaticEvents() {
  elements.restartButton.addEventListener("click", resetCurrentLevelProgress);
}

async function loadLevel(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`${path} returned HTTP ${response.status}.`);
  }

  const level = await response.json();
  if (!level || !level.id || !Array.isArray(level.tutorial)) {
    throw new Error(`${path} does not contain a valid level definition.`);
  }
  return level;
}

function renderNavigation() {
  elements.phaseList.innerHTML = state.levels.map((level, index) => {
    const complete = isLevelComplete(level);
    return `
      <button class="phase-link${complete ? " is-complete" : ""}" type="button" data-level-index="${index}" aria-current="${index === state.activeLevelIndex ? "page" : "false"}">
        <span class="phase-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="phase-name">${escapeHtml(level.title.replace(/^Phase\s+\d+\s*:\s*/i, ""))}</span>
        <span class="phase-check" aria-hidden="true">${complete ? "&#10003;" : ""}</span>
      </button>`;
  }).join("");

  elements.phaseList.querySelectorAll("[data-level-index]").forEach((button) => {
    button.addEventListener("click", () => openLevel(Number(button.dataset.levelIndex)));
  });
  elements.phaseCount.textContent = `${countCompletedLevels()} / ${state.levels.length}`;
}

function openLevel(index) {
  if (index < 0 || index >= state.levels.length) return;

  if (state.fogTimer) {
    window.clearInterval(state.fogTimer);
    state.fogTimer = null;
  }

  state.activeLevelIndex = index;
  state.activeLevel = state.levels[index];
  state.mirrorState = {};
  state.actionLog = [];
  state.winchPosition = 0;
  state.winchHeld = false;
  state.levelStartedAt = Date.now();

  const mirrors = getMirrors(state.activeLevel);
  state.selectedMirrorId = mirrors.length ? mirrors[0].id : null;
  state.selectedSystemId = mirrors.length ? mirrors[0].systemId || null : null;
  state.heldAssemblies = {};
  state.routeConfirmed = false;

  elements.appError.hidden = true;
  renderNavigation();
  renderLevel();
  if (state.activeLevel.id === "phase9-drifting-fog") {
    state.fogTimer = window.setInterval(updateLiveStatus, 1000);
  }
}

function renderLevel() {
  const level = state.activeLevel;
  if (!level) return;

  elements.breadcrumbPhase.textContent = level.title.toUpperCase();
  elements.levelNumber.textContent = `PHASE ${String(state.activeLevelIndex + 1).padStart(2, "0")}`;
  elements.levelDifficulty.textContent = level.difficulty || "TRAINING";
  elements.levelTitle.textContent = level.title;
  elements.levelSummary.textContent = level.summary;
  elements.scenePhaseLabel.textContent = level.title.toUpperCase();
  elements.objectiveCount.textContent = `${level.learningObjectives.length} OBJECTIVES`;

  renderObjectives();
  renderTutorial();
  renderControls();
  renderScene();
  renderActivityLog();
  updateLiveStatus();
}

function renderObjectives() {
  elements.objectiveList.innerHTML = state.activeLevel.learningObjectives.map((objective) =>
    `<li>${escapeHtml(objective)}</li>`
  ).join("");
}

function renderTutorial() {
  const level = state.activeLevel;
  const completed = getCompletedSteps(level);
  elements.tutorialList.innerHTML = level.tutorial.map((step, index) => {
    const isComplete = completed.has(index);
    return `
      <article class="tutorial-step${isComplete ? " is-complete" : ""}">
        <span class="step-number">${isComplete ? "&#10003;" : String(index + 1).padStart(2, "0")}</span>
        <div class="step-copy">
          <h3>${escapeHtml(step.id.replace(/-/g, " "))}</h3>
          <p>${escapeHtml(step.instruction)}</p>
          ${step.target ? `<span class="step-target">TARGET &middot; ${escapeHtml(step.target)}</span>` : ""}
        </div>
        <button class="step-toggle" type="button" data-step-index="${index}" aria-pressed="${isComplete}">
          ${isComplete ? "LOGGED" : "LOG STEP"}
        </button>
      </article>`;
  }).join("");

  elements.tutorialList.querySelectorAll("[data-step-index]").forEach((button) => {
    button.addEventListener("click", () => toggleTutorialStep(Number(button.dataset.stepIndex)));
  });

  elements.checkpointProgress.textContent = `${completed.size} / ${level.tutorial.length} COMPLETE`;
  elements.completionBanner.hidden = completed.size !== level.tutorial.length;
}

function renderControls() {
  const controls = state.activeLevel.controls || [];
  elements.controlList.innerHTML = controls.map((control) => `
    <button class="control-button" type="button" data-action="${escapeHtml(control.action)}" title="${escapeHtml(control.effect)}">
      <span class="control-copy">
        <strong>${escapeHtml(control.action.replace(/_/g, " ").toUpperCase())}</strong>
        <small>${escapeHtml(control.effect)}</small>
      </span>
      <span class="control-key" aria-hidden="true">APPLY</span>
    </button>`).join("");

  elements.controlList.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => performAction(button.dataset.action));
  });
}

function renderScene() {
  const level = state.activeLevel;
  const mirrors = getMirrors(level);
  const shoals = getShoals(level);
  const alignedCount = mirrors.filter((mirror) => getMirrorState(mirror.id).aligned).length;
  const completePath = mirrors.length > 0 && alignedCount === mirrors.length;
  const hasRelay = Boolean(level.startState.relayBeacon || level.startState.mirrorSystems || level.startState.sextantAssemblies);
  const targetText = getTargetLabel(level);

  elements.sceneNodes.innerHTML = `
    <div class="scene-node source"><span class="node-light"></span><span class="node-label">LIGHT SOURCE</span></div>
    ${hasRelay ? `<div class="scene-node relay"><span class="node-light${completePath ? " is-lit" : ""}"></span><span class="node-label">RELAY</span></div>` : ""}
    <div class="scene-node target"><span class="node-light${completePath ? " is-lit" : ""}"></span><span class="node-label">${escapeHtml(targetText)}</span></div>`;

  elements.shoalLayer.innerHTML = shoals.map((shoal, index) =>
    `<span class="shoal-cloud${index % 2 ? " is-right" : ""}" style="left:${index % 2 ? 72 : 17}%" title="${escapeHtml(shoal.id)}"></span>`
  ).join("");

  elements.sceneMirrors.innerHTML = mirrors.map((mirror, index) => {
    const mirrorState = getMirrorState(mirror.id);
    const basePosition = mirrors.length === 1 ? 50 : 13 + index * (74 / (mirrors.length - 1));
    const left = Math.max(5, Math.min(95, basePosition + mirrorState.offset * 2));
    const selected = mirror.id === state.selectedMirrorId;
    return `
      <div class="scene-mirror-wrap" style="left:${left}%">
        <button class="scene-mirror${selected ? " is-selected" : ""}${mirrorState.aligned ? " is-aligned" : ""}" type="button" data-mirror-id="${escapeHtml(mirror.id)}" style="--mirror-rotation:${mirrorState.rotation}deg" aria-label="Select ${escapeHtml(mirror.id)}${mirrorState.aligned ? ", aligned" : ""}" aria-pressed="${selected}">
          <span class="sr-only">${escapeHtml(mirror.id)}</span>
        </button>
        <span class="mirror-label">${escapeHtml(mirror.id.replace(/-/g, " "))}</span>
        <button class="mirror-alignment-toggle" type="button" data-align-id="${escapeHtml(mirror.id)}" aria-pressed="${mirrorState.aligned}">
          ${mirrorState.aligned ? "ALIGNED" : "MARK ALIGNED"}
        </button>
      </div>`;
  }).join("");

  elements.sceneMirrors.querySelectorAll("[data-mirror-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedMirrorId = button.dataset.mirrorId;
      const selected = mirrors.find((mirror) => mirror.id === state.selectedMirrorId);
      state.selectedSystemId = selected ? selected.systemId || null : null;
      logAction(`Selected ${state.selectedMirrorId}.`);
      renderScene();
      updateLiveStatus();
    });
  });

  elements.sceneMirrors.querySelectorAll("[data-align-id]").forEach((button) => {
    button.addEventListener("click", () => toggleMirrorAlignment(button.dataset.alignId));
  });

  elements.lightBeam.classList.toggle("is-active", completePath);
  elements.mirrorReadout.textContent = `${alignedCount} / ${mirrors.length} ALIGNED`;
  elements.seaScene.classList.toggle("has-fog", level.id === "phase9-drifting-fog");
  updateFogVisual();
}

function renderActivityLog() {
  if (!state.actionLog.length) {
    elements.activityLog.innerHTML = '<li class="log-empty">Awaiting first command.</li>';
    return;
  }
  elements.activityLog.innerHTML = state.actionLog.map((entry) => `<li>${escapeHtml(entry)}</li>`).join("");
}

function renderSystemStatus(visibility, mirrors, shoals) {
  const aligned = mirrors.filter((mirror) => getMirrorState(mirror.id).aligned).length;
  const shoalStatus = shoals.length ? "DRIFTING" : "CLEAR";
  const assemblies = state.activeLevel.startState.sextantAssemblies || [];
  const heldCount = assemblies.filter((assembly) => state.heldAssemblies[assembly.id]).length;
  const tetherStatus = assemblies.length
    ? `${heldCount} / ${assemblies.length} STEADY`
    : state.activeLevel.startState.tether
    ? (state.winchHeld ? "STEADY" : state.activeLevel.startState.tether.condition === "unstable" ? "UNSTABLE" : "STANDING BY")
    : state.activeLevel.startState.winch ? (state.winchHeld ? "STEADY" : "STANDING BY") : "NOT IN USE";
  const rows = [
    ["TETHER / WINCH", tetherStatus],
    ["MIRROR ALIGNMENT", `${aligned} / ${mirrors.length}`],
    ["CLOUD SHOALS", shoalStatus],
    ["TARGET VISIBILITY", visibility.toUpperCase()]
  ];

  elements.systemStatus.innerHTML = rows.map(([label, value]) => {
    const stateClass = value === "STEADY" || value === "CLEAR" || value === "VISIBLE" ? "is-good" :
      value === "UNSTABLE" || value === "LIMITED" || value === "DRIFTING" ? "is-warning" : "";
    return `<div class="system-row"><span>${escapeHtml(label)}</span><strong class="${stateClass}">${escapeHtml(value)}</strong></div>`;
  }).join("");
}

function updateLiveStatus() {
  if (!state.activeLevel) return;
  const level = state.activeLevel;
  const visibility = getVisibility();
  const mirrors = getMirrors(level);
  const shoals = getShoals(level);
  const aligned = mirrors.filter((mirror) => getMirrorState(mirror.id).aligned).length;

  elements.visibilityReadout.textContent = visibility.toUpperCase();
  elements.visibilityReadout.classList.toggle("is-warning", visibility === "limited");
  elements.sextantReadout.textContent = level.startState.sextant
    ? state.winchHeld ? "STEADY AT MARK" : state.winchPosition === 0 ? "AT START MARK" : state.winchPosition > 0 ? "OUTBOUND" : "REELING IN"
    : level.startState.sextantAssemblies ? `${level.startState.sextantAssemblies.length} SYSTEMS ACTIVE` : "STANDING BY";
  elements.routeStatus.textContent = state.routeConfirmed ? "ROUTE CONFIRMED" : "TRAINING IN PROGRESS";
  elements.routeStatus.classList.toggle("is-ready", state.routeConfirmed);
  renderSystemStatus(visibility, mirrors, shoals);
  updateFogVisual();
}

function updateFogVisual() {
  const visibility = getVisibility();
  elements.fogLayer.classList.toggle("is-hazy", visibility === "hazy");
  elements.fogLayer.classList.toggle("is-limited", visibility === "limited");
}

function getVisibility() {
  if (!state.activeLevel || state.activeLevel.id !== "phase9-drifting-fog") return "clear";
  const elapsedSeconds = (Date.now() - state.levelStartedAt) / 1000;
  if (elapsedSeconds < 25) return "clear";
  if (elapsedSeconds < 50) return "hazy";
  return "limited";
}

function performAction(action) {
  const mirrors = getMirrors(state.activeLevel);
  const selectedMirror = mirrors.find((mirror) => mirror.id === state.selectedMirrorId);
  const selectedState = selectedMirror ? getMirrorState(selectedMirror.id) : null;
  let message = action.replace(/_/g, " ");

  if (action === "select_mirror" && mirrors.length) {
    const currentIndex = mirrors.findIndex((mirror) => mirror.id === state.selectedMirrorId);
    const next = mirrors[(currentIndex + 1) % mirrors.length];
    state.selectedMirrorId = next.id;
    state.selectedSystemId = next.systemId || null;
    message = `Selected ${next.id}.`;
  } else if (action === "select_mirror_system" || action === "select_assembly") {
    const systems = getMirrorSystems(state.activeLevel);
    if (systems.length) {
      const currentIndex = systems.findIndex((system) => system.id === state.selectedSystemId);
      const next = systems[(currentIndex + 1) % systems.length];
      state.selectedSystemId = next.id;
      const nextMirror = mirrors.find((mirror) => mirror.systemId === next.id);
      state.selectedMirrorId = nextMirror ? nextMirror.id : state.selectedMirrorId;
      message = `Selected ${next.id}.`;
    }
  } else if (action === "rotate_clockwise" || action === "rotate_counterclockwise") {
    if (selectedState) {
      selectedState.rotation = (selectedState.rotation + (action === "rotate_clockwise" ? 15 : -15) + 360) % 360;
      selectedState.aligned = false;
      state.routeConfirmed = false;
      message = `Rotated ${state.selectedMirrorId} to ${selectedState.rotation} degrees.`;
    } else {
      message = "Select a mirror in the field view before rotating.";
    }
  } else if (action === "adjust_mirror_position_left" || action === "adjust_mirror_position_right") {
    if (selectedState) {
      selectedState.offset += action === "adjust_mirror_position_left" ? -1 : 1;
      selectedState.aligned = false;
      state.routeConfirmed = false;
      message = `Nudged ${state.selectedMirrorId} ${action.endsWith("left") ? "left" : "right"}.`;
    } else {
      message = "Select a mirror in the field view before repositioning.";
    }
  } else if (action === "pull_tether" || action === "reel_in") {
    state.winchPosition = Math.max(-2, state.winchPosition - 1);
    state.winchHeld = false;
    if (state.selectedSystemId) state.heldAssemblies[state.selectedSystemId] = false;
    state.routeConfirmed = false;
    message = "Pulled tether in; the sextant moved toward the platform.";
  } else if (action === "release_tether" || action === "pay_out") {
    state.winchPosition = Math.min(2, state.winchPosition + 1);
    state.winchHeld = false;
    if (state.selectedSystemId) state.heldAssemblies[state.selectedSystemId] = false;
    state.routeConfirmed = false;
    message = "Released tether; the sextant moved outward.";
  } else if (action === "hold_winch" || action === "hold") {
    if (state.selectedSystemId && getMirrorSystems(state.activeLevel).some((system) => system.id === state.selectedSystemId)) {
      state.heldAssemblies[state.selectedSystemId] = true;
      message = `${state.selectedSystemId} winch held; its sextant is marked steady.`;
    } else {
      state.winchHeld = true;
      message = "Winch held; the sextant is marked steady.";
    }
  } else if (action === "align" && selectedMirror) {
    toggleMirrorAlignment(selectedMirror.id);
    return;
  } else if (action.includes("observe") || action.includes("inspect") || action === "check_visibility") {
    message = `${action.replace(/_/g, " ")}: visibility ${getVisibility()}, ${mirrors.length} mirrors in field.`;
  } else if (action === "wait") {
    message = "Waiting and observing the current conditions.";
  } else if (["confirm_route", "confirm_safe_route", "chart_route", "activate_navigation_route", "reveal_safe_route"].includes(action)) {
    message = tryConfirmRoute();
  }

  logAction(message);
  renderScene();
  updateLiveStatus();
}

function tryConfirmRoute() {
  const level = state.activeLevel;
  const allMirrorsAligned = getMirrors(level).every((mirror) => getMirrorState(mirror.id).aligned);
  const assemblies = level.startState.sextantAssemblies || [];
  const hasWinch = Boolean(
    level.startState.tether ||
    level.startState.winch ||
    level.startState.sextantAssemblies
  );
  const visibility = getVisibility();

  if (!allMirrorsAligned) return "Route not ready: align every mirror first.";
  if (assemblies.length && assemblies.some((assembly) => !state.heldAssemblies[assembly.id])) {
    return "Route not ready: hold both sextant winches steady first.";
  }
  if (hasWinch && !assemblies.length && !state.winchHeld && level.id !== "phase3-basic-winch-control") {
    return "Route not ready: hold the winch and steady the sextant first.";
  }
  if (visibility === "limited") return "Route not ready: the distant target is obscured. Reset the phase for another attempt.";
  if (getCompletedSteps(level).size !== level.tutorial.length) return "Route not ready: log all training checkpoints first.";
  state.routeConfirmed = true;
  return "All checkpoints logged and the mirror path is aligned. Route confirmed.";
}

function toggleMirrorAlignment(mirrorId) {
  const mirrorState = getMirrorState(mirrorId);
  mirrorState.aligned = !mirrorState.aligned;
  state.routeConfirmed = false;
  state.selectedMirrorId = mirrorId;
  logAction(`${mirrorId} marked ${mirrorState.aligned ? "aligned" : "misaligned"}.`);
  renderScene();
  updateLiveStatus();
}

function toggleTutorialStep(index) {
  const completed = getCompletedSteps(state.activeLevel);
  state.routeConfirmed = false;
  if (completed.has(index)) {
    completed.delete(index);
  } else {
    if (state.activeLevel.id === "phase9-drifting-fog" &&
        index === state.activeLevel.tutorial.length - 1 &&
        getVisibility() === "limited") {
      logAction("Visibility is too limited to complete the final checkpoint. Reset the phase to retry.");
      return;
    }
    completed.add(index);
    logAction(`Logged checkpoint ${index + 1}.`);
  }
  saveProgress();
  renderTutorial();
  renderNavigation();
  updateLiveStatus();
}

function resetCurrentLevelProgress() {
  if (!state.activeLevel) return;
  delete state.completedSteps[state.activeLevel.id];
  saveProgress();
  openLevel(state.activeLevelIndex);
  logAction("Phase progress reset.");
  updateLiveStatus();
}

function logAction(message) {
  state.actionLog.unshift(message);
  state.actionLog = state.actionLog.slice(0, 5);
  renderActivityLog();
}

function getMirrors(level) {
  const start = level.startState || {};
  if (Array.isArray(start.horizonMirrors)) {
    return start.horizonMirrors.map((mirror) => ({ ...mirror, systemId: null }));
  }
  if (Array.isArray(start.sextantAssemblies)) {
    return start.sextantAssemblies.flatMap((system) =>
      (system.mirrors || []).map((mirror) => ({ ...mirror, systemId: system.id }))
    );
  }
  if (Array.isArray(start.mirrorSystems)) {
    return start.mirrorSystems.flatMap((system) =>
      (system.mirrors || []).map((mirror) => ({ ...mirror, systemId: system.id }))
    );
  }
  return [];
}

function getMirrorSystems(level) {
  const start = level.startState || {};
  return start.sextantAssemblies || start.mirrorSystems || [];
}

function getShoals(level) {
  const start = level.startState || {};
  if (Array.isArray(start.cloudShoals)) return start.cloudShoals;
  return [];
}

function getTargetLabel(level) {
  const start = level.startState || {};
  if (start.destinationDock) return "DESTINATION DOCK";
  if (start.destinationIndicator) return "DESTINATION";
  if (start.targetIndicator) return "TARGET INDICATOR";
  if (start.seaLane !== undefined) return "SAFE SEA LANE";
  return "NAVIGATION TARGET";
}

function getMirrorState(mirrorId) {
  if (!state.mirrorState[mirrorId]) {
    state.mirrorState[mirrorId] = { rotation: 0, offset: 0, aligned: false };
  }
  return state.mirrorState[mirrorId];
}

function getCompletedSteps(level) {
  if (!Array.isArray(state.completedSteps[level.id])) {
    state.completedSteps[level.id] = [];
  }
  return new Set(state.completedSteps[level.id]);
}

function isLevelComplete(level) {
  const completed = state.completedSteps[level.id];
  return Array.isArray(completed) && completed.length === level.tutorial.length;
}

function countCompletedLevels() {
  return state.levels.filter(isLevelComplete).length;
}

function loadProgress() {
  try {
    const stored = window.localStorage.getItem(PROGRESS_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    console.warn("Saved training progress could not be read; starting with a clean log.", error);
    return {};
  }
}

function saveProgress() {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state.completedSteps));
  } catch (error) {
    console.warn("Training progress could not be saved in this browser.", error);
  }
}

function showError(message) {
  elements.appError.textContent = message;
  elements.appError.hidden = false;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}
