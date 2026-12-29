"use strict";

const PHASE_DATA = [
    {
        "id":  "phase1-alignment",
        "title":  "Phase 1: Alignment",
        "difficulty":  "beginner",
        "summary":  "Learn to control the winch-tether sextant, align two horizon mirrors, and open a safe sea lane.",
        "learningObjectives":  [
                                   "Use the winch to pay out and reel in the tether.",
                                   "Observe how tether length and tension affect sextant alignment.",
                                   "Align two horizon mirrors to establish a safe sea lane."
                               ],
        "startState":  {
                           "sextant":  "at the starting platform",
                           "tether":  {
                                          "attached":  true,
                                          "length":  "short",
                                          "tension":  "neutral"
                                      },
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "horizon-mirror-1",
                                                      "state":  "misaligned",
                                                      "position":  "near horizon, left of lane"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-2",
                                                      "state":  "misaligned",
                                                      "position":  "near horizon, right of lane"
                                                  }
                                              ],
                           "seaLane":  "closed"
                       },
        "controls":  [
                         {
                             "action":  "pay_out",
                             "effect":  "Lengthen the tether and move the sextant outward."
                         },
                         {
                             "action":  "reel_in",
                             "effect":  "Shorten the tether and draw the sextant inward."
                         },
                         {
                             "action":  "hold",
                             "effect":  "Stop the winch and let tether tension settle."
                         },
                         {
                             "action":  "align",
                             "effect":  "Adjust the sextant aim while the tether is steady."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "winch-basics",
                             "instruction":  "The sextant is tethered to your platform. Pay out to extend its reach, reel in to bring it back, and hold to steady it.",
                             "completeWhen":  "The player pays out, reels in, and holds the winch at least once."
                         },
                         {
                             "id":  "steady-the-sextant",
                             "instruction":  "A taut, moving tether makes precise alignment harder. Stop the winch and wait for the sextant to settle before aiming.",
                             "completeWhen":  "The player holds the winch until tether tension is steady."
                         },
                         {
                             "id":  "align-first-mirror",
                             "instruction":  "Aim the sextant at the first horizon mirror. Make small adjustments and confirm when its reflected horizon lines up with the sight.",
                             "target":  "horizon-mirror-1",
                             "completeWhen":  "The first mirror is aligned."
                         },
                         {
                             "id":  "align-second-mirror",
                             "instruction":  "Use the winch to reach the second mirror, steady the tether, then align its reflection with the first.",
                             "target":  "horizon-mirror-2",
                             "completeWhen":  "The second mirror is aligned with the first."
                         },
                         {
                             "id":  "open-safe-lane",
                             "instruction":  "Both horizon mirrors are aligned. Confirm the sightline to chart the safe passage.",
                             "completeWhen":  "The player confirms the continuous sightline through both mirrors."
                         }
                     ],
        "successCriteria":  [
                                "horizon-mirror-1 is aligned",
                                "horizon-mirror-2 is aligned",
                                "The sightline passes through both mirrors",
                                "The sea lane is marked safe"
                            ],
        "failureAndRecovery":  {
                                   "misalignment":  "Keep the lane closed and let the player adjust the sextant again.",
                                   "tetherAtReachLimit":  "Stop further payout and prompt the player to reposition or reel in.",
                                   "unstableTether":  "Do not accept alignment until the player holds the winch and the tether settles."
                               },
        "completion":  {
                           "seaLane":  "open",
                           "nextLevel":  "phase2"
                       }
    },
    {
        "id":  "phase2-mirror-connection",
        "title":  "Phase 2: Mirror Connection",
        "difficulty":  "beginner",
        "summary":  "Rotate three horizon mirrors to guide a continuous light path to the target indicator.",
        "learningObjectives":  [
                                   "Rotate each horizon mirror to change the reflected beam direction.",
                                   "Connect the mirrors in order to maintain one continuous light path.",
                                   "Guide the final reflection to the target indicator."
                               ],
        "startState":  {
                           "lightSource":  {
                                               "position":  "near horizon, left of the mirror line",
                                               "beam":  "on"
                                           },
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "horizon-mirror-1",
                                                      "position":  "left",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-2",
                                                      "position":  "center",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-3",
                                                      "position":  "right",
                                                      "orientation":  "misaligned"
                                                  }
                                              ],
                           "targetIndicator":  {
                                                   "position":  "beyond the third mirror",
                                                   "state":  "unlit"
                                               },
                           "lightPath":  "broken"
                       },
        "interactionRules":  [
                                 "Select a horizon mirror and rotate it to change the direction of its reflected beam.",
                                 "A beam must hit the reflective face of the next mirror to continue the path.",
                                 "The final mirror must direct its beam onto the target indicator."
                             ],
        "controls":  [
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected mirror clockwise."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected mirror counterclockwise."
                         },
                         {
                             "action":  "inspect_light_path",
                             "effect":  "Show which mirrors the beam currently reaches and where it stops."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "trace-the-beam",
                             "instruction":  "Follow the incoming beam from the light source. The mirrors must pass the light from the first mirror to the second, then to the third.",
                             "completeWhen":  "The player inspects the incoming light path."
                         },
                         {
                             "id":  "connect-first-mirror",
                             "instruction":  "Select the first horizon mirror and rotate it until its reflected beam reaches the second mirror.",
                             "target":  "horizon-mirror-1",
                             "completeWhen":  "The first mirror reflects light onto the second."
                         },
                         {
                             "id":  "connect-second-mirror",
                             "instruction":  "Rotate the second mirror so the beam from the first reaches the third mirror.",
                             "target":  "horizon-mirror-2",
                             "completeWhen":  "The second mirror reflects light onto the third."
                         },
                         {
                             "id":  "aim-at-target",
                             "instruction":  "Rotate the third mirror to direct the beam onto the target indicator.",
                             "target":  "horizon-mirror-3",
                             "completeWhen":  "The third mirror directs light onto the target indicator."
                         },
                         {
                             "id":  "verify-continuous-path",
                             "instruction":  "Inspect the full light path and make small corrections to any mirror where the beam breaks.",
                             "completeWhen":  "A continuous beam reaches the target indicator through all three mirrors."
                         }
                     ],
        "successCriteria":  [
                                "The incoming beam reaches horizon-mirror-1.",
                                "horizon-mirror-1 reflects the beam onto horizon-mirror-2.",
                                "horizon-mirror-2 reflects the beam onto horizon-mirror-3.",
                                "horizon-mirror-3 reflects the beam onto the target indicator.",
                                "The target indicator is lit by one continuous path through all three mirrors."
                            ],
        "failureAndRecovery":  {
                                   "beamMissesMirror":  "Keep the target indicator unlit and show where the beam stops. Let the player rotate that mirror and inspect the path again.",
                                   "partialPath":  "Preserve the aligned portion of the path so the player can focus on the next misaligned mirror.",
                                   "overshotAlignment":  "Allow rotation in either direction and reinspection without resetting the other mirrors."
                               },
        "completion":  {
                           "lightPath":  "continuous",
                           "targetIndicator":  "lit",
                           "nextLevel":  "phase3"
                       }
    },
    {
        "id":  "phase3-basic-winch-control",
        "title":  "Phase 3: Basic Winch Control",
        "difficulty":  "beginner",
        "summary":  "Use the winch to pull in and release the tether, moving the sextant between marked positions.",
        "learningObjectives":  [
                                   "Pull in the tether to move the sextant closer to the winch.",
                                   "Release the tether to move the sextant farther away.",
                                   "Use the winch hold control to steady the sextant at a target position."
                               ],
        "startState":  {
                           "winch":  {
                                         "state":  "stopped",
                                         "cableAttached":  true
                                     },
                           "tether":  {
                                          "length":  "medium",
                                          "tension":  "neutral"
                                      },
                           "sextant":  {
                                           "position":  "starting mark",
                                           "movement":  "steady"
                                       },
                           "positionMarkers":  [
                                                   "near mark",
                                                   "starting mark",
                                                   "far mark"
                                               ]
                       },
        "interactionRules":  [
                                 "Pulling in shortens the tether and moves the attached sextant toward the winch.",
                                 "Releasing pays out the tether and moves the attached sextant away from the winch.",
                                 "Holding stops winch movement and steadies the sextant at its current position."
                             ],
        "controls":  [
                         {
                             "action":  "pull_tether",
                             "effect":  "Retract the cable and move the sextant toward the winch."
                         },
                         {
                             "action":  "release_tether",
                             "effect":  "Pay out the cable and move the sextant away from the winch."
                         },
                         {
                             "action":  "hold_winch",
                             "effect":  "Stop the winch and steady the sextant."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "pull-sextant-closer",
                             "instruction":  "Use pull to retract the tether. Watch the sextant move toward the winch and stop when it reaches the near mark.",
                             "target":  "near mark",
                             "completeWhen":  "The sextant reaches the near mark using pull_tether."
                         },
                         {
                             "id":  "release-sextant-outward",
                             "instruction":  "Use release to pay out the tether. The sextant should move away from the winch toward the far mark.",
                             "target":  "far mark",
                             "completeWhen":  "The sextant reaches the far mark using release_tether."
                         },
                         {
                             "id":  "hold-position",
                             "instruction":  "Hold the winch to stop cable movement and steady the sextant at the marked position.",
                             "completeWhen":  "The winch is held and the sextant is steady at the far mark."
                         }
                     ],
        "successCriteria":  [
                                "The player pulls the tether to move the sextant from the starting mark to the near mark.",
                                "The player releases the tether to move the sextant from the near mark to the far mark.",
                                "The player holds the winch to stop movement and steady the sextant at the far mark."
                            ],
        "failureAndRecovery":  {
                                   "overshotPositionMarker":  "Allow the player to reverse direction with pull_tether or release_tether and try again.",
                                   "cableAtTravelLimit":  "Stop winch movement at the cable limit and show the player which direction remains available.",
                                   "sextantStillMoving":  "Do not count the position as steady until the player uses hold_winch."
                               },
        "completion":  {
                           "sextantPosition":  "far mark",
                           "winchState":  "stopped",
                           "nextLevel":  "phase4"
                       }
    },
    {
        "id":  "phase4-moving-cloud-shoals",
        "title":  "Phase 4: Moving Cloud Shoals",
        "difficulty":  "beginner",
        "summary":  "Observe slow-moving cloud shoals and align the horizon mirrors during a clear window to open the safe sea lane.",
        "learningObjectives":  [
                                   "Observe the slow, predictable movement of cloud shoals across the sea lane.",
                                   "Recognize when the full lane is clear.",
                                   "Time mirror alignment so a continuous sightline opens the lane before the shoals return."
                               ],
        "startState":  {
                           "seaLane":  "closed",
                           "cloudShoals":  [
                                               {
                                                   "id":  "cloud-shoal-1",
                                                   "position":  "crossing the entrance",
                                                   "movement":  "slow, steady drift toward the exit",
                                                   "blocksSeaLane":  true
                                               },
                                               {
                                                   "id":  "cloud-shoal-2",
                                                   "position":  "approaching from beyond the exit",
                                                   "movement":  "slow, steady drift toward the entrance",
                                                   "blocksSeaLane":  false
                                               }
                                           ],
                           "movementPattern":  "The shoals drift on a predictable repeating cycle, leaving a short clear window between crossings.",
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "horizon-mirror-1",
                                                      "position":  "entrance",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-2",
                                                      "position":  "middle",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-3",
                                                      "position":  "exit",
                                                      "orientation":  "misaligned"
                                                  }
                                              ],
                           "lightPath":  "blocked"
                       },
        "interactionRules":  [
                                 "Cloud shoals move slowly and continue drifting while the player observes or adjusts mirrors.",
                                 "A shoal covering any part of the lane blocks the safe passage.",
                                 "The lane can only open when both shoals are clear and all three mirrors form one continuous sightline."
                             ],
        "controls":  [
                         {
                             "action":  "observe_shoals",
                             "effect":  "Track shoal positions and the direction they are drifting."
                         },
                         {
                             "action":  "wait",
                             "effect":  "Let the shoals continue their slow drift until a clear window appears."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected horizon mirror clockwise."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected horizon mirror counterclockwise."
                         },
                         {
                             "action":  "inspect_lane",
                             "effect":  "Show whether either shoal blocks the lane and whether the mirror sightline is continuous."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "observe-cloud-shoal-movement",
                             "instruction":  "Watch both cloud shoals drift across the lane. Notice their direction and the repeating gap between crossings.",
                             "completeWhen":  "The player observes the shoals long enough to identify their drift and the upcoming clear window."
                         },
                         {
                             "id":  "wait-for-clear-window",
                             "instruction":  "Wait until both shoals have moved clear of the entire sea lane. Use the lane view to confirm the opening.",
                             "completeWhen":  "Neither cloud shoal is covering any part of the lane."
                         },
                         {
                             "id":  "align-mirrors-in-window",
                             "instruction":  "During the clear window, rotate the entrance, middle, and exit mirrors to pass one continuous sightline through the lane.",
                             "target":  "horizon-mirror-1,horizon-mirror-2,horizon-mirror-3",
                             "completeWhen":  "All three mirrors are aligned while both shoals remain clear."
                         },
                         {
                             "id":  "confirm-safe-lane",
                             "instruction":  "Inspect the lane and confirm the continuous sightline before the next shoal drifts back across it.",
                             "completeWhen":  "The clear lane has a continuous mirror sightline and is confirmed safe."
                         }
                     ],
        "successCriteria":  [
                                "Both cloud shoals are outside the sea lane.",
                                "All three horizon mirrors are aligned into a continuous sightline during the clear window.",
                                "The player confirms the lane is safe before either shoal returns."
                            ],
        "failureAndRecovery":  {
                                   "shoalReturnsBeforeConfirmation":  "Keep the sea lane closed, preserve mirror orientations, and let the player wait for the next clear window.",
                                   "brokenSightline":  "Identify the mirror where the light path stops so the player can correct it during a clear window.",
                                   "clearWindowMissed":  "Keep the shoals moving on their predictable cycle and allow another timing attempt."
                               },
        "completion":  {
                           "seaLane":  "open",
                           "lightPath":  "continuous",
                           "shoalsClearAtConfirmation":  true,
                           "nextLevel":  "phase5"
                       }
    },
    {
        "id":  "phase5-first-navigation-challenge",
        "title":  "Phase 5: First Navigation Challenge",
        "difficulty":  "beginner",
        "summary":  "Use the winch, align horizon mirrors, and time the crossing of moving cloud shoals to chart a safe route to the destination dock.",
        "learningObjectives":  [
                                   "Use pull and release winch controls to position the sextant at a survey mark.",
                                   "Observe moving cloud shoals and find a clear route window.",
                                   "Align three horizon mirrors into a continuous sightline during the clear window.",
                                   "Chart a safe route from the starting platform to the destination dock."
                               ],
        "startState":  {
                           "route":  "uncharted",
                           "winch":  {
                                         "state":  "stopped",
                                         "cableAttached":  true
                                     },
                           "tether":  {
                                          "length":  "medium",
                                          "tension":  "neutral"
                                      },
                           "sextant":  {
                                           "position":  "starting mark",
                                           "movement":  "steady"
                                       },
                           "positionMarkers":  [
                                                   "near mark",
                                                   "starting mark",
                                                   "survey mark"
                                               ],
                           "cloudShoals":  [
                                               {
                                                   "id":  "cloud-shoal-1",
                                                   "position":  "crossing the entrance",
                                                   "movement":  "slow, steady drift toward the dock",
                                                   "blocksRoute":  true
                                               },
                                               {
                                                   "id":  "cloud-shoal-2",
                                                   "position":  "approaching from beyond the dock",
                                                   "movement":  "slow, steady drift toward the starting platform",
                                                   "blocksRoute":  false
                                               }
                                           ],
                           "shoalMovementPattern":  "The shoals move on a slow, predictable cycle with a clear window between crossings.",
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "horizon-mirror-1",
                                                      "position":  "entrance",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-2",
                                                      "position":  "middle",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "horizon-mirror-3",
                                                      "position":  "dock approach",
                                                      "orientation":  "misaligned"
                                                  }
                                              ],
                           "destinationDock":  {
                                                   "position":  "beyond the shoal crossing",
                                                   "indicator":  "unlit"
                                               },
                           "lightPath":  "broken"
                       },
        "interactionRules":  [
                                 "Pulling in shortens the tether and moves the sextant toward the starting platform; releasing pays out cable and moves it toward the survey mark.",
                                 "The sextant must be steady at the survey mark for precise mirror alignment.",
                                 "The cloud shoals continue their slow, predictable movement while the player operates the winch or aligns mirrors.",
                                 "A route can only be charted when both shoals are clear, the mirrors form a continuous sightline to the destination dock, and the sextant is steady."
                             ],
        "controls":  [
                         {
                             "action":  "pull_tether",
                             "effect":  "Retract the cable and move the sextant toward the starting platform."
                         },
                         {
                             "action":  "release_tether",
                             "effect":  "Pay out the cable and move the sextant toward the survey mark."
                         },
                         {
                             "action":  "hold_winch",
                             "effect":  "Stop cable movement and steady the sextant."
                         },
                         {
                             "action":  "observe_shoals",
                             "effect":  "Track both shoals and their direction of drift."
                         },
                         {
                             "action":  "wait",
                             "effect":  "Let the shoals continue drifting until the route is clear."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected horizon mirror clockwise."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected horizon mirror counterclockwise."
                         },
                         {
                             "action":  "inspect_route",
                             "effect":  "Show sextant stability, shoal coverage, mirror alignment, and the sightline to the dock."
                         },
                         {
                             "action":  "chart_route",
                             "effect":  "Record the route to the destination dock if all safety conditions are met."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "practice-pull",
                             "instruction":  "Pull in the tether to move the sextant from the starting mark toward the near mark.",
                             "target":  "near mark",
                             "completeWhen":  "The sextant reaches the near mark using pull_tether."
                         },
                         {
                             "id":  "position-at-survey-mark",
                             "instruction":  "Release the tether to move the sextant back outward to the survey mark, then hold the winch to steady it.",
                             "target":  "survey mark",
                             "completeWhen":  "The sextant is steady at the survey mark after using release_tether and hold_winch."
                         },
                         {
                             "id":  "observe-and-time-the-shoals",
                             "instruction":  "Observe both slow-moving shoals and wait for a window when the entire route to the dock is clear.",
                             "completeWhen":  "The player identifies a clear window with both shoals outside the route."
                         },
                         {
                             "id":  "align-route-mirrors",
                             "instruction":  "While the sextant is steady and the route is clear, rotate the entrance, middle, and dock-approach mirrors to form one continuous sightline.",
                             "target":  "horizon-mirror-1,horizon-mirror-2,horizon-mirror-3",
                             "completeWhen":  "The three mirrors direct a continuous sightline to the destination dock during the clear window."
                         },
                         {
                             "id":  "chart-safe-route",
                             "instruction":  "Inspect the full route. When the dock is visible through the mirrors and both shoals are clear, chart the safe route before the window closes.",
                             "target":  "destination dock",
                             "completeWhen":  "The safe route to the destination dock is charted while all safety conditions are met."
                         }
                     ],
        "successCriteria":  [
                                "The player uses pull_tether to move the sextant toward the near mark and release_tether to return it to the survey mark.",
                                "The sextant is steady at the survey mark when mirror alignment is confirmed.",
                                "Both cloud shoals are outside the route when it is charted.",
                                "All three horizon mirrors form a continuous sightline to the destination dock.",
                                "The player charts the route before the clear window closes."
                            ],
        "failureAndRecovery":  {
                                   "shoalReturnsBeforeCharting":  "Do not chart the route; preserve the mirror orientations and let the player wait for the next clear window.",
                                   "sextantMovesDuringAlignment":  "Do not accept mirror alignment until the player holds the winch and the sextant steadies at the survey mark.",
                                   "brokenSightline":  "Show which mirror breaks the path to the dock and allow it to be corrected without resetting the other mirrors.",
                                   "sextantOvershootsMarker":  "Allow the player to reverse winch direction and return to the survey mark."
                               },
        "completion":  {
                           "route":  "charted_safe",
                           "destination":  "destination dock",
                           "shoalsClearAtCharting":  true,
                           "lightPath":  "continuous",
                           "sextantPosition":  "survey mark",
                           "nextLevel":  "phase6"
                       }
    },
    {
        "id":  "phase6-multiple-sextants",
        "title":  "Phase 6: Multiple Sextants",
        "difficulty":  "intermediate",
        "summary":  "Coordinate two independently winched sextant assemblies to connect both mirror sections and activate the navigation route.",
        "learningObjectives":  [
                                   "Select and control each sextant assembly independently.",
                                   "Position and steady both sextants with their own winch and tether.",
                                   "Align the two mirror sections so light passes through both assemblies to the destination.",
                                   "Verify that both systems are stable before activating the route."
                               ],
        "startState":  {
                           "route":  "inactive",
                           "lightSource":  {
                                               "position":  "starting platform",
                                               "state":  "on"
                                           },
                           "sextantAssemblies":  [
                                                     {
                                                         "id":  "sextant-assembly-1",
                                                         "role":  "connect light source to relay beacon",
                                                         "winch":  {
                                                                       "state":  "stopped",
                                                                       "cableAttached":  true
                                                                   },
                                                         "tether":  {
                                                                        "length":  "medium",
                                                                        "tension":  "neutral"
                                                                    },
                                                         "sextant":  {
                                                                         "position":  "starting mark",
                                                                         "movement":  "steady"
                                                                     },
                                                         "surveyPosition":  "survey mark",
                                                         "mirrors":  [
                                                                         {
                                                                             "id":  "assembly-1-mirror-1",
                                                                             "position":  "source side",
                                                                             "orientation":  "misaligned"
                                                                         },
                                                                         {
                                                                             "id":  "assembly-1-mirror-2",
                                                                             "position":  "relay side",
                                                                             "orientation":  "misaligned"
                                                                         }
                                                                     ],
                                                         "routeSegment":  "broken"
                                                     },
                                                     {
                                                         "id":  "sextant-assembly-2",
                                                         "role":  "connect relay beacon to destination",
                                                         "winch":  {
                                                                       "state":  "stopped",
                                                                       "cableAttached":  true
                                                                   },
                                                         "tether":  {
                                                                        "length":  "medium",
                                                                        "tension":  "neutral"
                                                                    },
                                                         "sextant":  {
                                                                         "position":  "starting mark",
                                                                         "movement":  "steady"
                                                                     },
                                                         "surveyPosition":  "survey mark",
                                                         "mirrors":  [
                                                                         {
                                                                             "id":  "assembly-2-mirror-1",
                                                                             "position":  "relay side",
                                                                             "orientation":  "misaligned"
                                                                         },
                                                                         {
                                                                             "id":  "assembly-2-mirror-2",
                                                                             "position":  "destination side",
                                                                             "orientation":  "misaligned"
                                                                         }
                                                                     ],
                                                         "routeSegment":  "broken"
                                                     }
                                                 ],
                           "relayBeacon":  {
                                               "state":  "unlit"
                                           },
                           "destinationIndicator":  {
                                                        "state":  "unlit"
                                                    },
                           "combinedLightPath":  "broken"
                       },
        "interactionRules":  [
                                 "Each sextant assembly has its own winch, tether, sextant position, and pair of mirrors.",
                                 "Winch controls affect only the currently selected assembly; mirror rotation affects only the selected mirror in that assembly.",
                                 "Assembly 1 must connect the light source to the relay beacon, and assembly 2 must continue the path from the relay beacon to the destination.",
                                 "The navigation route activates only when both sextants are steady at their survey positions and both mirror sections form one continuous light path."
                             ],
        "controls":  [
                         {
                             "action":  "select_assembly",
                             "effect":  "Choose sextant-assembly-1 or sextant-assembly-2 for the next control."
                         },
                         {
                             "action":  "pull_tether",
                             "effect":  "Retract the selected assembly\u0027s cable and move its sextant toward its platform."
                         },
                         {
                             "action":  "release_tether",
                             "effect":  "Pay out the selected assembly\u0027s cable and move its sextant toward its survey position."
                         },
                         {
                             "action":  "hold_winch",
                             "effect":  "Stop the selected winch and steady that sextant."
                         },
                         {
                             "action":  "select_mirror",
                             "effect":  "Choose a mirror belonging to the currently selected assembly."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected mirror clockwise."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected mirror counterclockwise."
                         },
                         {
                             "action":  "inspect_navigation_route",
                             "effect":  "Show each assembly\u0027s position and stability, both route segments, the relay beacon, and the destination indicator."
                         },
                         {
                             "action":  "activate_navigation_route",
                             "effect":  "Activate the route when both assemblies are steady and the combined light path reaches the destination."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "select-first-assembly",
                             "instruction":  "Select sextant-assembly-1. Its controls are independent from the second assembly, so check the selected assembly before operating its winch.",
                             "target":  "sextant-assembly-1",
                             "completeWhen":  "The player selects sextant-assembly-1."
                         },
                         {
                             "id":  "position-first-assembly",
                             "instruction":  "Use pull and release to position the first sextant at its survey mark, then hold its winch steady.",
                             "target":  "sextant-assembly-1",
                             "completeWhen":  "The first sextant is steady at its survey position."
                         },
                         {
                             "id":  "connect-first-route-segment",
                             "instruction":  "Select each mirror in assembly 1 and align the light from the source through both mirrors to the relay beacon.",
                             "target":  "assembly-1-mirror-1,assembly-1-mirror-2",
                             "completeWhen":  "Assembly 1 creates a continuous light path to the relay beacon."
                         },
                         {
                             "id":  "position-and-align-second-assembly",
                             "instruction":  "Select sextant-assembly-2, position its sextant at its survey mark, hold it steady, then align its mirrors from the relay beacon toward the destination.",
                             "target":  "sextant-assembly-2",
                             "completeWhen":  "The second sextant is steady and its mirrors connect the relay beacon to the destination."
                         },
                         {
                             "id":  "coordinate-route-activation",
                             "instruction":  "Inspect both assemblies. When both are steady and the light path runs from the source through the relay to the destination, activate the navigation route.",
                             "completeWhen":  "The combined path is continuous and the route activates."
                         }
                     ],
        "successCriteria":  [
                                "Both sextants are at their survey positions and their winches are held steady.",
                                "Assembly 1 reflects light from the source through its mirrors to the relay beacon.",
                                "Assembly 2 reflects light from the relay beacon through its mirrors to the destination.",
                                "The relay beacon and destination indicator are lit by one continuous combined path.",
                                "The player activates the route while both assemblies remain stable."
                            ],
        "failureAndRecovery":  {
                                   "wrongAssemblySelected":  "Show which assembly is selected and allow the player to switch before issuing winch or mirror controls.",
                                   "oneAssemblyUnstable":  "Keep the route inactive and identify which sextant needs to be held steady; preserve both mirror alignments.",
                                   "brokenRouteSegment":  "Identify whether the break is before or after the relay and allow the player to adjust only that assembly\u0027s mirrors.",
                                   "sextantOvershootsSurveyPosition":  "Allow the player to reverse that assembly\u0027s winch direction and return to its survey mark."
                               },
        "completion":  {
                           "route":  "active",
                           "relayBeacon":  "lit",
                           "destinationIndicator":  "lit",
                           "assembly1":  "steady_and_aligned",
                           "assembly2":  "steady_and_aligned",
                           "nextLevel":  "phase7"
                       }
    },
    {
        "id":  "phase7-narrow-sea-lane",
        "title":  "Phase 7: Narrow Sea Lane",
        "difficulty":  "intermediate",
        "summary":  "Thread a precise mirror path through a narrow passage that shifts between moving cloud shoals.",
        "learningObjectives":  [
                                   "Observe how the moving cloud shoals shift the narrow safe passage.",
                                   "Precisely position each mirror inside the current passage.",
                                   "Adjust mirror angles to maintain one continuous sightline to the destination.",
                                   "Confirm the route while all mirrors remain safely within the passage."
                               ],
        "startState":  {
                           "route":  "uncharted",
                           "cloudShoals":  [
                                               {
                                                   "id":  "cloud-shoal-left",
                                                   "position":  "left boundary of the passage",
                                                   "movement":  "slow drift toward the center, then away",
                                                   "blocksRoute":  true
                                               },
                                               {
                                                   "id":  "cloud-shoal-right",
                                                   "position":  "right boundary of the passage",
                                                   "movement":  "slow drift toward the center, then away",
                                                   "blocksRoute":  true
                                               }
                                           ],
                           "passage":  {
                                           "width":  "narrow",
                                           "position":  "between the two cloud shoals",
                                           "movement":  "shifts as the shoals drift",
                                           "state":  "open"
                                       },
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "passage-mirror-1",
                                                      "position":  "entrance, outside the safe centerline",
                                                      "orientation":  "misaligned",
                                                      "positionTolerance":  "tight",
                                                      "orientationTolerance":  "tight"
                                                  },
                                                  {
                                                      "id":  "passage-mirror-2",
                                                      "position":  "middle, outside the safe centerline",
                                                      "orientation":  "misaligned",
                                                      "positionTolerance":  "tight",
                                                      "orientationTolerance":  "tight"
                                                  },
                                                  {
                                                      "id":  "passage-mirror-3",
                                                      "position":  "exit, outside the safe centerline",
                                                      "orientation":  "misaligned",
                                                      "positionTolerance":  "tight",
                                                      "orientationTolerance":  "tight"
                                                  }
                                              ],
                           "destinationIndicator":  {
                                                        "position":  "beyond the narrow passage",
                                                        "state":  "unlit"
                                                    },
                           "lightPath":  "broken"
                       },
        "interactionRules":  [
                                 "The safe passage is the narrow gap between the cloud shoals and shifts as they drift.",
                                 "Each mirror must be positioned inside the current passage boundaries and centered within the tight safe tolerance.",
                                 "Each mirror must also be angled precisely so the light reaches the next mirror and then the destination indicator.",
                                 "The route can only be confirmed while all mirrors remain inside the passage and the sightline is continuous."
                             ],
        "controls":  [
                         {
                             "action":  "observe_shoals",
                             "effect":  "Track both shoals and see how their movement shifts the safe passage."
                         },
                         {
                             "action":  "wait",
                             "effect":  "Observe the next part of the shoal movement cycle."
                         },
                         {
                             "action":  "select_mirror",
                             "effect":  "Choose one of the three passage mirrors to adjust."
                         },
                         {
                             "action":  "adjust_mirror_position_left",
                             "effect":  "Nudge the selected mirror left toward the current safe centerline."
                         },
                         {
                             "action":  "adjust_mirror_position_right",
                             "effect":  "Nudge the selected mirror right toward the current safe centerline."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected mirror clockwise by a small adjustment."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected mirror counterclockwise by a small adjustment."
                         },
                         {
                             "action":  "inspect_passage",
                             "effect":  "Show passage boundaries, mirror placement, mirror angles, and where the light path stops."
                         },
                         {
                             "action":  "confirm_safe_route",
                             "effect":  "Confirm the route if the continuous sightline and all mirror positions are safe."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "read-moving-boundaries",
                             "instruction":  "Observe both cloud shoals and watch the narrow passage shift between them. Use the passage markers to identify its current safe centerline.",
                             "completeWhen":  "The player identifies the current passage boundaries and centerline."
                         },
                         {
                             "id":  "position-entrance-mirror",
                             "instruction":  "Nudge the entrance mirror into the narrow safe passage, then make small angle adjustments until its reflection reaches the middle mirror.",
                             "target":  "passage-mirror-1",
                             "completeWhen":  "The entrance mirror is within the safe position tolerance and reflects toward the middle mirror."
                         },
                         {
                             "id":  "position-middle-mirror",
                             "instruction":  "Track the shifting passage and carefully position the middle mirror inside its current boundaries. Align its reflection with the exit mirror.",
                             "target":  "passage-mirror-2",
                             "completeWhen":  "The middle mirror is safely positioned and reflects toward the exit mirror."
                         },
                         {
                             "id":  "position-exit-mirror",
                             "instruction":  "Position the exit mirror within the safe passage and adjust its angle to reach the destination indicator.",
                             "target":  "passage-mirror-3",
                             "completeWhen":  "The exit mirror is safely positioned and lights the destination indicator."
                         },
                         {
                             "id":  "confirm-narrow-route",
                             "instruction":  "Inspect the full passage. Make any final precise corrections, then confirm the route while all mirrors are inside the moving safe boundaries.",
                             "completeWhen":  "A continuous sightline reaches the destination and all mirrors remain safely positioned."
                         }
                     ],
        "successCriteria":  [
                                "All three mirrors are centered inside the current narrow passage boundaries.",
                                "All mirror angles are within the tight alignment tolerance.",
                                "The light path is continuous from the entrance through the middle and exit mirrors to the destination.",
                                "The player confirms the route before the moving shoals shift any mirror outside the safe passage."
                            ],
        "failureAndRecovery":  {
                                   "shoalShiftsPassage":  "Keep the route unconfirmed and show which mirror is outside the updated passage. Let the player reposition it.",
                                   "mirrorOutsideSafeBoundary":  "Mark the unsafe mirror and allow precise left or right nudges back toward the passage centerline.",
                                   "brokenSightline":  "Identify the mirror where the reflection misses and let the player adjust its position or angle.",
                                   "overshotPositionOrAngle":  "Allow small adjustments in either direction without resetting the other mirrors."
                               },
        "completion":  {
                           "route":  "confirmed_safe",
                           "lightPath":  "continuous",
                           "mirrorsWithinPassage":  true,
                           "nextLevel":  "phase8"
                       }
    },
    {
        "id":  "phase8-unstable-tether",
        "title":  "Phase 8: Unstable Tether",
        "difficulty":  "intermediate",
        "summary":  "Compensate for an unstable winch cable that shifts the sextant, making careful positioning and mirror alignment essential.",
        "learningObjectives":  [
                                   "Observe how an unstable tether causes the sextant to drift.",
                                   "Use small pull and release corrections instead of long winch movements.",
                                   "Hold the winch and wait for the sextant to settle before aligning mirrors.",
                                   "Maintain a continuous sightline while correcting for tether movement."
                               ],
        "startState":  {
                           "route":  "uncharted",
                           "winch":  {
                                         "state":  "stopped",
                                         "cableAttached":  true
                                     },
                           "tether":  {
                                          "condition":  "unstable",
                                          "length":  "medium",
                                          "tension":  "fluctuating",
                                          "effect":  "Gradual cable shifts nudge the sextant away from its last position."
                                      },
                           "sextant":  {
                                           "position":  "near the survey mark",
                                           "movement":  "slow drift",
                                           "stability":  "unstable"
                                       },
                           "surveyMark":  "center of the alignment station",
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "tether-mirror-1",
                                                      "position":  "entrance",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "tether-mirror-2",
                                                      "position":  "middle",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "tether-mirror-3",
                                                      "position":  "exit",
                                                      "orientation":  "misaligned"
                                                  }
                                              ],
                           "destinationIndicator":  {
                                                        "state":  "unlit"
                                                    },
                           "lightPath":  "broken"
                       },
        "interactionRules":  [
                                 "The unstable tether can shift the sextant position even when the winch is stopped.",
                                 "Short pull or release inputs make smaller position corrections; long inputs risk overshooting the survey mark.",
                                 "The sextant must be held until its drift settles before mirror alignment can be confirmed.",
                                 "If the tether shifts the sextant during alignment, the sightline must be inspected and corrected again."
                             ],
        "controls":  [
                         {
                             "action":  "observe_tether",
                             "effect":  "Show tether tension and the direction the sextant is drifting."
                         },
                         {
                             "action":  "pull_tether",
                             "effect":  "Make a brief pull to shorten the tether and nudge the sextant toward the winch."
                         },
                         {
                             "action":  "release_tether",
                             "effect":  "Make a brief release to lengthen the tether and nudge the sextant away from the winch."
                         },
                         {
                             "action":  "hold_winch",
                             "effect":  "Stop winch movement and damp the tether until the sextant settles."
                         },
                         {
                             "action":  "select_mirror",
                             "effect":  "Choose one of the three horizon mirrors to adjust."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Make a small clockwise adjustment to the selected mirror."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Make a small counterclockwise adjustment to the selected mirror."
                         },
                         {
                             "action":  "inspect_alignment",
                             "effect":  "Show sextant drift, tether tension, mirror alignment, and where the light path stops."
                         },
                         {
                             "action":  "confirm_route",
                             "effect":  "Confirm the route when the sextant is settled and the sightline reaches the destination."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "observe-tether-drift",
                             "instruction":  "Observe the cable and sextant before adjusting anything. Note the direction the sextant is drifting relative to the survey mark.",
                             "completeWhen":  "The player observes the tether and identifies the sextant drift direction."
                         },
                         {
                             "id":  "make-small-winch-corrections",
                             "instruction":  "Use brief pull or release inputs to nudge the sextant toward the survey mark. Inspect after each adjustment instead of holding the winch continuously.",
                             "target":  "survey mark",
                             "completeWhen":  "The sextant is centered near the survey mark without overshooting."
                         },
                         {
                             "id":  "steady-the-sextant",
                             "instruction":  "Hold the winch and wait while the tether tension settles. Do not begin precise alignment while the sextant is still drifting.",
                             "completeWhen":  "The sextant remains steady at the survey mark."
                         },
                         {
                             "id":  "align-mirrors-carefully",
                             "instruction":  "Align the entrance, middle, and exit mirrors with small angle adjustments. Reinspect the path if the tether shifts the sextant.",
                             "target":  "tether-mirror-1,tether-mirror-2,tether-mirror-3",
                             "completeWhen":  "All three mirrors form a continuous sightline while the sextant is steady."
                         },
                         {
                             "id":  "confirm-stable-route",
                             "instruction":  "Check the tether and full sightline one final time. Confirm the route only while the sextant remains settled.",
                             "completeWhen":  "The route is confirmed with a steady sextant and continuous light path."
                         }
                     ],
        "successCriteria":  [
                                "The player observes the tether and makes small pull or release corrections toward the survey mark.",
                                "The sextant is held steady and no longer drifts during mirror alignment.",
                                "All three horizon mirrors form a continuous sightline to the destination.",
                                "The player confirms the route while the sextant is settled."
                            ],
        "failureAndRecovery":  {
                                   "sextantDriftsFromMark":  "Show the direction of drift and allow another brief pull or release correction.",
                                   "winchInputOvershoots":  "Allow the player to reverse direction with a short correction instead of resetting the level.",
                                   "alignmentAttemptedWhileMoving":  "Do not confirm alignment; prompt the player to hold the winch until the sextant settles.",
                                   "sightlineBreaksAfterShift":  "Identify the mirror where the path breaks and allow it to be realigned after the sextant is steady."
                               },
        "completion":  {
                           "route":  "confirmed",
                           "sextantStability":  "steady",
                           "lightPath":  "continuous",
                           "nextLevel":  "phase9"
                       }
    },
    {
        "id":  "phase9-drifting-fog",
        "title":  "Phase 9: Drifting Fog",
        "difficulty":  "intermediate",
        "summary":  "Complete the mirror alignment and confirm the route before drifting fog obscures the distant target.",
        "learningObjectives":  [
                                   "Monitor visibility as fog gradually drifts across the route.",
                                   "Align the mirrors accurately while keeping the distant target in sight.",
                                   "Complete and confirm the route before visibility reaches the limited threshold."
                               ],
        "startState":  {
                           "route":  "uncharted",
                           "fog":  {
                                       "density":  "clear",
                                       "movement":  "slow drift toward the navigation channel",
                                       "visibilityProgression":  [
                                                                     "clear",
                                                                     "hazy",
                                                                     "limited"
                                                                 ],
                                       "progression":  "gradual and continuous",
                                       "targetVisibilityThreshold":  "limited"
                                   },
                           "horizonMirrors":  [
                                                  {
                                                      "id":  "fog-mirror-1",
                                                      "position":  "entrance",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "fog-mirror-2",
                                                      "position":  "middle",
                                                      "orientation":  "misaligned"
                                                  },
                                                  {
                                                      "id":  "fog-mirror-3",
                                                      "position":  "exit",
                                                      "orientation":  "misaligned"
                                                  }
                                              ],
                           "targetIndicator":  {
                                                   "position":  "distant beyond the exit mirror",
                                                   "visibility":  "visible",
                                                   "state":  "unlit"
                                               },
                           "lightPath":  "broken"
                       },
        "interactionRules":  [
                                 "Fog gradually thickens throughout the attempt and does not pause while the player adjusts mirrors.",
                                 "The distant target remains visible while visibility is clear or hazy, but cannot be reliably sighted once visibility reaches limited.",
                                 "The route can only be confirmed when the mirror path is continuous and the target indicator is still visible.",
                                 "If visibility becomes limited before confirmation, the attempt must be retried after visibility clears."
                             ],
        "controls":  [
                         {
                             "action":  "check_visibility",
                             "effect":  "Show current fog density and whether the distant target remains clearly visible."
                         },
                         {
                             "action":  "select_mirror",
                             "effect":  "Choose one of the three horizon mirrors to adjust."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected mirror clockwise by a small adjustment."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected mirror counterclockwise by a small adjustment."
                         },
                         {
                             "action":  "inspect_light_path",
                             "effect":  "Show mirror alignment, the continuous light path, and the target\u0027s current visibility."
                         },
                         {
                             "action":  "confirm_route",
                             "effect":  "Confirm the route if the target is visible and the mirror path is continuous."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "check-clear-visibility",
                             "instruction":  "Check the fog and locate the distant target indicator while visibility is clear.",
                             "completeWhen":  "The player identifies the target while visibility is clear."
                         },
                         {
                             "id":  "align-first-mirror",
                             "instruction":  "Select the entrance mirror and make small adjustments to direct the beam toward the middle mirror.",
                             "target":  "fog-mirror-1",
                             "completeWhen":  "The entrance mirror directs light toward the middle mirror."
                         },
                         {
                             "id":  "align-remaining-mirrors",
                             "instruction":  "Align the middle and exit mirrors to carry the light path to the distant target. Check visibility as the fog drifts in.",
                             "target":  "fog-mirror-2,fog-mirror-3",
                             "completeWhen":  "All three mirrors form a continuous path and the target remains visible."
                         },
                         {
                             "id":  "confirm-before-fog",
                             "instruction":  "When the target is lit and still visible, confirm the route before visibility reaches limited.",
                             "completeWhen":  "The route is confirmed while visibility is clear or hazy."
                         }
                     ],
        "successCriteria":  [
                                "All three mirrors are aligned into a continuous light path.",
                                "The path reaches and lights the distant target indicator.",
                                "The player confirms the route before visibility reaches limited."
                            ],
        "failureAndRecovery":  {
                                   "visibilityBecomesLimited":  "Do not confirm the route. Reset the fog to clear for a new attempt and preserve the mirror orientations already achieved.",
                                   "targetLostInFog":  "Show that the target is no longer visible and let the player retry when visibility clears.",
                                   "brokenLightPath":  "Identify the mirror where the beam stops so the player can correct it while the target remains visible."
                               },
        "completion":  {
                           "route":  "confirmed",
                           "targetIndicator":  "lit_and_visible",
                           "visibilityAtConfirmation":  "clear_or_hazy",
                           "lightPath":  "continuous",
                           "nextLevel":  "phase10"
                       }
    },
    {
        "id":  "phase10-double-mirror-challenge",
        "title":  "Phase 10: Double Mirror Challenge",
        "difficulty":  "intermediate",
        "summary":  "Align two connected mirror systems so a continuous light path reveals the final safe route.",
        "learningObjectives":  [
                                   "Distinguish between two independently adjustable mirror systems.",
                                   "Align the first system to carry light from the source to the relay.",
                                   "Align the second system to continue the light path from the relay to the destination.",
                                   "Verify both systems together before revealing the final safe route."
                               ],
        "startState":  {
                           "safeRoute":  "hidden",
                           "lightSource":  {
                                               "position":  "starting platform",
                                               "state":  "on"
                                           },
                           "mirrorSystems":  [
                                                 {
                                                     "id":  "mirror-system-1",
                                                     "role":  "connect the light source to the relay",
                                                     "mirrors":  [
                                                                     {
                                                                         "id":  "system-1-mirror-1",
                                                                         "position":  "source side",
                                                                         "orientation":  "misaligned"
                                                                     },
                                                                     {
                                                                         "id":  "system-1-mirror-2",
                                                                         "position":  "relay side",
                                                                         "orientation":  "misaligned"
                                                                     }
                                                                 ],
                                                     "lightPath":  "broken"
                                                 },
                                                 {
                                                     "id":  "mirror-system-2",
                                                     "role":  "connect the relay to the destination",
                                                     "mirrors":  [
                                                                     {
                                                                         "id":  "system-2-mirror-1",
                                                                         "position":  "relay side",
                                                                         "orientation":  "misaligned"
                                                                     },
                                                                     {
                                                                         "id":  "system-2-mirror-2",
                                                                         "position":  "destination side",
                                                                         "orientation":  "misaligned"
                                                                     }
                                                                 ],
                                                     "lightPath":  "broken"
                                                 }
                                             ],
                           "relayBeacon":  {
                                               "state":  "unlit"
                                           },
                           "destinationIndicator":  {
                                                        "state":  "unlit"
                                                    },
                           "combinedLightPath":  "broken"
                       },
        "interactionRules":  [
                                 "Each mirror system can be selected and aligned independently.",
                                 "Mirror system 1 must carry light from the source through its pair of mirrors to the relay beacon.",
                                 "Mirror system 2 must continue light from the relay through its pair of mirrors to the destination indicator.",
                                 "The final safe route remains hidden until both systems are aligned and form one continuous light path."
                             ],
        "controls":  [
                         {
                             "action":  "select_mirror_system",
                             "effect":  "Choose mirror-system-1 or mirror-system-2 for adjustment."
                         },
                         {
                             "action":  "select_mirror",
                             "effect":  "Choose one mirror in the selected system."
                         },
                         {
                             "action":  "rotate_clockwise",
                             "effect":  "Rotate the selected mirror clockwise by a small adjustment."
                         },
                         {
                             "action":  "rotate_counterclockwise",
                             "effect":  "Rotate the selected mirror counterclockwise by a small adjustment."
                         },
                         {
                             "action":  "inspect_route",
                             "effect":  "Show each system\u0027s alignment, the relay state, the destination indicator, and where the combined path stops."
                         },
                         {
                             "action":  "reveal_safe_route",
                             "effect":  "Reveal the route when both systems connect the source to the destination through the relay."
                         }
                     ],
        "tutorial":  [
                         {
                             "id":  "inspect-two-systems",
                             "instruction":  "Inspect the route and identify which mirror pair belongs to the source-to-relay section and which belongs to the relay-to-destination section.",
                             "completeWhen":  "The player identifies both mirror systems and their route roles."
                         },
                         {
                             "id":  "align-source-to-relay",
                             "instruction":  "Select mirror system 1 and adjust its two mirrors until the source lights the relay beacon.",
                             "target":  "mirror-system-1",
                             "completeWhen":  "A continuous light path reaches the relay through both mirrors in system 1."
                         },
                         {
                             "id":  "align-relay-to-destination",
                             "instruction":  "Select mirror system 2 and align its two mirrors so light continues from the relay to the destination indicator.",
                             "target":  "mirror-system-2",
                             "completeWhen":  "A continuous light path reaches the destination through both mirrors in system 2."
                         },
                         {
                             "id":  "verify-connected-path",
                             "instruction":  "Inspect both mirror systems together. Correct any break before revealing the final route.",
                             "completeWhen":  "The source, relay, and destination form one continuous light path."
                         },
                         {
                             "id":  "reveal-final-safe-route",
                             "instruction":  "When both systems are aligned and the destination indicator is lit, reveal the final safe route.",
                             "completeWhen":  "The final safe route is revealed."
                         }
                     ],
        "successCriteria":  [
                                "Both mirrors in system 1 direct light from the source to the relay beacon.",
                                "Both mirrors in system 2 continue light from the relay to the destination indicator.",
                                "The relay beacon and destination indicator are lit by one continuous path.",
                                "The player reveals the final safe route only after both systems are aligned."
                            ],
        "failureAndRecovery":  {
                                   "brokenFirstSystem":  "Identify the mirror that breaks the source-to-relay path and allow system 1 to be adjusted without resetting system 2.",
                                   "brokenSecondSystem":  "Identify the mirror that breaks the relay-to-destination path and allow system 2 to be adjusted without resetting system 1.",
                                   "wrongSystemSelected":  "Show the selected mirror system and let the player switch before making further adjustments.",
                                   "routeRevealAttemptedEarly":  "Keep the safe route hidden and indicate which mirror system still needs alignment."
                               },
        "completion":  {
                           "safeRoute":  "revealed",
                           "combinedLightPath":  "continuous",
                           "relayBeacon":  "lit",
                           "destinationIndicator":  "lit",
                           "nextLevel":  "complete"
                       }
    }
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

function initialize() {
  cacheElements();
  bindStaticEvents();

  if (!Array.isArray(PHASE_DATA) || PHASE_DATA.length !== 10) {
    showError("The embedded phase data is incomplete. Check the phase definitions in game.js.");
    return;
  }

  state.levels = PHASE_DATA;
  renderNavigation();
  openLevel(0);
  elements.restartButton.disabled = false;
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
