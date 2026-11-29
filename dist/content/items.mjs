// Written in the content editor (editor.html). Safe to edit by hand too: it's JSON after 'export default'.
export default {
  "uniques": [
    {
      "id": "wicks-old-toolkit",
      "name": "wick's Old Toolkit",
      "set": "lowlight",
      "base": "proof-of-concept",
      "level": 1,
      "primary": {
        "damage": [
          5,
          6
        ],
        "signal": 11
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "story",
          "id": "claimjack"
        }
      ],
      "flavour": "wick's handle in the header, and a function called cancel() he never mentions.",
      "keep": true,
      "effect": {
        "when": "hit",
        "if": "target-below-half",
        "do": "damage+",
        "value": 2
      }
    },
    {
      "id": "neighbours-wifi",
      "name": "Neighbour's Wi-Fi",
      "base": "open-proxy",
      "level": 2,
      "primary": {
        "signal": 35,
        "reduction": 2
      },
      "secondary": {
        "scavenge": 10
      },
      "sources": [
        {
          "kind": "sprawl"
        }
      ],
      "flavour": "Forty flats in Harrow Cross share one line, with a Tenements Board seal on the router.",
      "effect": {
        "when": "struck",
        "do": "stack",
        "stat": "evasion",
        "value": 2,
        "cap": 8,
        "text": "Each attack that lands on you adds 2% Evasion for the rest of the fight, up to 8%."
      },
      "why": "Dodge more the more you're hit."
    },
    {
      "id": "boot-loop",
      "name": "Boot Loop",
      "base": "reverse-shell",
      "level": 3,
      "primary": {
        "signal": 20,
        "regen": 4
      },
      "secondary": {
        "crit": 4
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 1
        }
      ],
      "flavour": "It has rebooted every night since the Sprawl mounted in 2086.",
      "effect": {
        "when": "struck",
        "if": "below-half",
        "do": "stack",
        "stat": "regen",
        "value": 1,
        "cap": 4,
        "text": "Each attack that lands on you while you are below half health adds 1 Regen for the rest of the fight, up to 4."
      },
      "why": "Keep fighting once you drop below half."
    },
    {
      "id": "duckyscript",
      "name": "DuckyScript",
      "base": "one-liner",
      "level": 4,
      "primary": {
        "damage": 6,
        "signal": 19
      },
      "secondary": {
        "crit": 5
      },
      "sources": [
        {
          "kind": "guard",
          "id": "watchdog"
        }
      ],
      "flavour": "Types faster than anyone watching.",
      "effect": {
        "when": "hit",
        "if": "early",
        "do": "damage%",
        "value": 8
      },
      "why": "Win short fights in the first three cycles."
    },
    {
      "id": "logger-spool",
      "name": "Logger Spool",
      "base": "weaponized-exploit",
      "level": 5,
      "primary": {
        "damage": [
          11,
          13
        ]
      },
      "secondary": {
        "sync": 5
      },
      "effect": {
        "when": "hit",
        "if": "synced",
        "do": "damage%",
        "value": 25
      },
      "sources": [
        {
          "kind": "strain",
          "id": "keylogger"
        }
      ],
      "flavour": "Every keystroke, played back at the worst moment.",
      "why": "Fire on the beat inside Sync Windows."
    },
    {
      "id": "cryptominer",
      "name": "Cryptominer",
      "base": "socks-tunnel",
      "level": 5,
      "primary": {
        "signal": 54,
        "reduction": 1
      },
      "secondary": {
        "clock": 12
      },
      "downside": {
        "accuracy": -5
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 1,
        "scale": "cycles",
        "cap": 8,
        "text": "Adds 1% Clock Speed for each cycle the fight has lasted, up to 8%."
      },
      "sources": [
        {
          "kind": "strain",
          "id": "hashrat"
        }
      ],
      "flavour": "Someone else's cycles, your coin.",
      "why": "Speed up the longer a fight runs."
    },
    {
      "id": "hotfix",
      "name": "Hotfix",
      "base": "tty-upgrade",
      "level": 5,
      "primary": {
        "signal": 20,
        "regen": 7
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat-x2",
        "stat": "regen"
      },
      "sources": [
        {
          "kind": "strain",
          "id": "patchwork"
        }
      ],
      "flavour": "Pushed to production. Prayed over.",
      "secondary": {
        "reduction": 1,
        "evasion": 3
      },
      "why": "Regen your way back from below half."
    },
    {
      "id": "flood-ramp",
      "name": "Flood Ramp",
      "base": "cron-job",
      "level": 6,
      "primary": {
        "damage": 5,
        "signal": 21
      },
      "secondary": {
        "payload": 2
      },
      "effect": {
        "when": "hit",
        "if": "target-burning",
        "do": "damage+",
        "value": 3
      },
      "sources": [
        {
          "kind": "strain",
          "id": "floodgate"
        }
      ],
      "flavour": "Starts as a trickle.",
      "why": "Hit the parts your burns are on."
    },
    {
      "id": "shade-filter",
      "name": "Shade Filter",
      "base": "tty-upgrade",
      "level": 6,
      "primary": {
        "signal": 21,
        "regen": 4
      },
      "secondary": {
        "evasion": 8
      },
      "effect": {
        "when": "always",
        "if": "even-cycle",
        "do": "stat-x2",
        "stat": "evasion"
      },
      "sources": [
        {
          "kind": "strain",
          "id": "flicker"
        }
      ],
      "flavour": "Now you see me.",
      "why": "Dodge more on even cycles."
    },
    {
      "id": "ransom-note",
      "name": "Ransom Note",
      "base": "weaponized-exploit",
      "level": 7,
      "primary": {
        "damage": [
          13,
          16
        ]
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "hit",
        "if": "target-signature",
        "do": "crit%",
        "value": 20
      },
      "sources": [
        {
          "kind": "strain",
          "id": "extortion"
        }
      ],
      "flavour": "Signed TOLLGATE. The sum it asks is always the client's premium, to the credit.",
      "why": "Crit the virus's signature part."
    },
    {
      "id": "leech-hook",
      "name": "Leech Hook",
      "base": "weaponized-exploit",
      "level": 8,
      "primary": {
        "damage": [
          13,
          18
        ]
      },
      "secondary": {
        "leech": 2
      },
      "downside": {
        "reduction": -1
      },
      "effect": {
        "when": "crit",
        "do": "leech-x",
        "value": 5
      },
      "sources": [
        {
          "kind": "strain",
          "id": "leech"
        }
      ],
      "flavour": "It hooks a stray's handshake and drinks from the line while the stray waits for an answer.",
      "why": "Crit to heal through Leech."
    },
    {
      "id": "watchdog-whitelist",
      "name": "Watchdog Whitelist",
      "base": "socks-tunnel",
      "level": 8,
      "primary": {
        "signal": 67,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "do": "stack",
        "over": 15,
        "stat": "reduction",
        "value": 1,
        "cap": 2,
        "text": "Each attack that lands for more than 15% of your max health adds 1 Block for the rest of the fight, up to 2."
      },
      "sources": [
        {
          "kind": "guard",
          "id": "watchdog"
        }
      ],
      "flavour": "Halcyon's watchdogs pass anything with a Guarantee seal on it. This has one.",
      "secondary": {
        "regen": 3,
        "evasion": 3
      },
      "why": "Harden against hits that take a big bite."
    },
    {
      "id": "brick-key",
      "name": "Brick Key",
      "base": "exploit-chain",
      "level": 11,
      "primary": {
        "damage": [
          18,
          22
        ]
      },
      "secondary": {
        "crit": 5
      },
      "effect": {
        "when": "hit",
        "if": "target-loud",
        "do": "damage%",
        "value": 30
      },
      "sources": [
        {
          "kind": "strain",
          "id": "bricker"
        }
      ],
      "flavour": "Halcyon writes off the box it lands on and pays the claim in two business days.",
      "why": "Hit parts that have gone loud."
    },
    {
      "id": "echo-chamber",
      "name": "Echo Chamber",
      "base": "dropper",
      "level": 11,
      "primary": {
        "damage": 7,
        "signal": 32
      },
      "secondary": {
        "echo": 10
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "stat-x2",
        "stat": "echo"
      },
      "sources": [
        {
          "kind": "strain",
          "id": "echo"
        }
      ],
      "flavour": "Everything you say, said again.",
      "why": "Echo more while a part winds up a tell."
    },
    {
      "id": "hive-mind",
      "name": "Swarm Intelligence",
      "base": "dropper",
      "level": 12,
      "primary": {
        "damage": 7,
        "signal": 35
      },
      "secondary": {
        "payload": 2
      },
      "downside": {
        "signal": -10
      },
      "effect": {
        "when": "hit",
        "if": "helper-out",
        "do": "burn%",
        "value": 35
      },
      "sources": [
        {
          "kind": "strain",
          "id": "overrun"
        }
      ],
      "flavour": "SWARMLINE rents it out by the hour, a thousand boxes at a time.",
      "why": "Burn while your helpers work."
    },
    {
      "id": "cell-key",
      "name": "Cell Key",
      "base": "exploit-chain",
      "level": 13,
      "primary": {
        "damage": [
          20,
          26
        ]
      },
      "secondary": {
        "critDamage": 6
      },
      "effect": {
        "when": "start",
        "do": "force-crit"
      },
      "sources": [
        {
          "kind": "strain",
          "id": "sleeper"
        }
      ],
      "flavour": "Wakes it up the hard way.",
      "why": "Open every fight with a crit."
    },
    {
      "id": "gate-bypass",
      "name": "Gate Bypass",
      "base": "vpn-cascade",
      "level": 14,
      "primary": {
        "signal": 88,
        "reduction": 3
      },
      "effect": {
        "when": "always",
        "if": "helper-out",
        "do": "stat+",
        "stat": "reduction",
        "value": 3
      },
      "sources": [
        {
          "kind": "guard",
          "id": "bouncer"
        }
      ],
      "flavour": "TOLLGATE charges a fee to cross its servers. This pays it in someone else's name.",
      "secondary": {
        "payload": 4,
        "clock": 4
      },
      "why": "Hold a helper out to harden yourself."
    },
    {
      "id": "trace-loop",
      "name": "Trace Loop",
      "base": "root-shell",
      "level": 14,
      "primary": {
        "signal": 41,
        "regen": 9
      },
      "secondary": {
        "accuracy": 5
      },
      "effect": {
        "when": "tagged",
        "do": "heal",
        "value": 3
      },
      "sources": [
        {
          "kind": "guard",
          "id": "tracer"
        }
      ],
      "flavour": "The longer it watches, the more it learns.",
      "why": "Heal by hitting Tagged parts."
    },
    {
      "id": "cold-boot",
      "name": "Cold Boot",
      "base": "root-shell",
      "level": 16,
      "primary": {
        "signal": 48,
        "regen": 9
      },
      "secondary": {
        "sanitize": 8
      },
      "effect": {
        "when": "struck",
        "if": "below-20",
        "do": "restore%",
        "value": 30,
        "limit": "run"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 2
        }
      ],
      "flavour": "Pull the plug. Start clean.",
      "why": "Come back once a run from the brink."
    },
    {
      "id": "shredder-routine",
      "name": "Shredder Routine",
      "base": "zero-click",
      "level": 18,
      "primary": {
        "damage": [
          28,
          34
        ]
      },
      "secondary": {
        "crit": 6
      },
      "downside": {
        "reduction": -1
      },
      "effect": {
        "when": "hit",
        "if": "target-bare",
        "do": "damage%",
        "value": 30
      },
      "sources": [
        {
          "kind": "guard",
          "id": "shredder"
        }
      ],
      "flavour": "Nothing left to recover.",
      "why": "Hit parts once their armor is gone."
    },
    {
      "id": "tollgate-token",
      "name": "TOLLGATE Token",
      "base": "implant",
      "level": 22,
      "primary": {
        "damage": 7,
        "signal": 41
      },
      "secondary": {
        "sanitize": 8
      },
      "effect": {
        "when": "cut",
        "do": "heal",
        "value": 8
      },
      "sources": [
        {
          "kind": "contract",
          "id": "takeover",
          "crew": "ransomware"
        }
      ],
      "flavour": "Every toll paid, every lock opened.",
      "why": "Heal by cutting parts' moves."
    },
    {
      "id": "swarmline-swarm-key",
      "name": "SWARMLINE Swarm Key",
      "base": "loader",
      "level": 22,
      "primary": {
        "damage": 15,
        "signal": 63
      },
      "secondary": {
        "sync": 6
      },
      "effect": {
        "when": "custom",
        "do": "sync-wide"
      },
      "sources": [
        {
          "kind": "contract",
          "id": "takeover",
          "crew": "worm"
        }
      ],
      "flavour": "A thousand nodes keeping time.",
      "why": "Catch more Sync Windows."
    },
    {
      "id": "palemask",
      "name": "Calling Card",
      "base": "restricted-shell-escape",
      "level": 22,
      "primary": {
        "signal": 74,
        "regen": 16
      },
      "secondary": {
        "evasion": 5
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat-x2",
        "stat": "evasion"
      },
      "sources": [
        {
          "kind": "contract",
          "id": "takeover",
          "crew": "ghostroot"
        }
      ],
      "flavour": "Wear the face. See what they see.",
      "why": "Dodge more while you're below half."
    },
    {
      "id": "lowlight-badge",
      "name": "LOWLIGHT Badge",
      "set": "lowlight",
      "base": "implant",
      "level": 22,
      "primary": {
        "damage": 9,
        "signal": 36
      },
      "secondary": {
        "crit": 5
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 5,
        "scale": "contracts"
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "story",
          "id": "contractor"
        }
      ],
      "flavour": "Crew first. Always."
    },
    {
      "id": "crowbar",
      "name": "Crowbar",
      "set": "wrecking",
      "base": "hypervisor-escape",
      "level": 50,
      "primary": {
        "damage": [
          102,
          128
        ]
      },
      "effect": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "if": "target-below-half",
        "text": "+5% damage to parts below half"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "breaker",
      "secondary": {
        "crit": 10,
        "critDamage": 24
      }
    },
    {
      "id": "det-cord",
      "name": "Det Cord",
      "set": "wrecking",
      "base": "metamorphic-engine",
      "level": 50,
      "primary": {
        "damage": 42,
        "signal": 175,
        "payload": 21
      },
      "effect": {
        "when": "break",
        "do": "chit-fade",
        "value": 2,
        "text": "When you break a part, you gain a ◆ that fades after 2 cycles."
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "breaker",
      "secondary": {
        "damage": 12,
        "crit": 8
      }
    },
    {
      "id": "hard-hat",
      "name": "Hard Hat",
      "set": "wrecking",
      "base": "firmware-shell",
      "level": 50,
      "primary": {
        "signal": 223,
        "regen": 48,
        "restore": 96
      },
      "effect": {
        "when": "always",
        "if": "momentum-full",
        "do": "stat+",
        "stat": "reduction",
        "value": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "breaker",
      "secondary": {
        "crit": 8,
        "reduction": 4
      }
    },
    {
      "id": "blast-map",
      "name": "Blast Map",
      "set": "wrecking",
      "base": "firmware-rootkit",
      "level": 50,
      "primary": {
        "damage": 25,
        "signal": 123
      },
      "effect": {
        "when": "hit",
        "if": "target-healthiest",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "breaker",
      "secondary": {
        "damage": 12,
        "crit": 8
      }
    },
    {
      "id": "drill",
      "name": "Drill",
      "set": "strongbox",
      "base": "covert-channel",
      "level": 50,
      "primary": {
        "signal": 446,
        "reduction": 12
      },
      "effect": {
        "when": "always",
        "if": "shielded",
        "do": "stat+",
        "stat": "reduction",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "bastion",
      "secondary": {
        "restore": 24,
        "reduction": 4
      }
    },
    {
      "id": "combination",
      "name": "Combination",
      "set": "strongbox",
      "base": "metamorphic-engine",
      "level": 50,
      "primary": {
        "damage": 42,
        "signal": 175,
        "payload": 21
      },
      "effect": {
        "when": "custom",
        "do": "shield+%",
        "value": 10,
        "text": "Shields you raise are 10% larger"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "bastion",
      "secondary": {
        "clock": 8,
        "restore": 16
      }
    },
    {
      "id": "vault-door",
      "name": "Vault Door",
      "set": "strongbox",
      "base": "firmware-shell",
      "level": 50,
      "primary": {
        "signal": 223,
        "regen": 48,
        "restore": 96
      },
      "effect": {
        "when": "struck",
        "do": "halve",
        "limit": "fight",
        "text": "The first hit on you each fight deals half"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "bastion",
      "secondary": {
        "signal": 48,
        "restore": 20
      }
    },
    {
      "id": "tumbler",
      "name": "Tumbler",
      "set": "strongbox",
      "base": "firmware-rootkit",
      "level": 50,
      "primary": {
        "damage": 25,
        "signal": 123
      },
      "effect": {
        "when": "shielded",
        "do": "heal",
        "value": 2
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "bastion",
      "secondary": {
        "signal": 48,
        "clock": 6
      }
    },
    {
      "id": "exit",
      "name": "Exit",
      "set": "palemask",
      "base": "hypervisor-escape",
      "level": 50,
      "primary": {
        "damage": [
          102,
          128
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-below-half",
        "do": "crit%",
        "value": 15
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "infiltrator",
      "secondary": {
        "crit": 12,
        "critDamage": 24
      }
    },
    {
      "id": "veil",
      "name": "Veil",
      "set": "palemask",
      "base": "covert-channel",
      "level": 50,
      "primary": {
        "signal": 446,
        "reduction": 12
      },
      "effect": {
        "when": "always",
        "if": "no-helper",
        "do": "stat+",
        "stat": "evasion",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "infiltrator",
      "secondary": {
        "crit": 8,
        "payload": 8
      }
    },
    {
      "id": "pillow",
      "name": "Pillow",
      "set": "palemask",
      "base": "firmware-shell",
      "level": 50,
      "primary": {
        "signal": 223,
        "regen": 48,
        "restore": 96
      },
      "effect": {
        "when": "struck",
        "if": "below-half",
        "do": "restore%",
        "value": 2
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "infiltrator",
      "secondary": {
        "crit": 8,
        "payload": 6
      }
    },
    {
      "id": "mask",
      "name": "Mask",
      "set": "palemask",
      "base": "firmware-rootkit",
      "level": 50,
      "primary": {
        "damage": 25,
        "signal": 123
      },
      "effect": {
        "when": "custom",
        "do": "first-hit%",
        "value": 12,
        "text": "Your first hit on each part deals 12% more"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "infiltrator",
      "secondary": {
        "damage": 12,
        "crit": 8
      }
    },
    {
      "id": "cron",
      "name": "Cron",
      "set": "load-balanced",
      "base": "metamorphic-engine",
      "level": 50,
      "primary": {
        "damage": 42,
        "signal": 175,
        "payload": 21
      },
      "effect": {
        "when": "hit",
        "if": "helper-out",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "operator",
      "secondary": {
        "payload": 12,
        "clock": 8
      }
    },
    {
      "id": "relay",
      "name": "Relay",
      "set": "load-balanced",
      "base": "covert-channel",
      "level": 50,
      "primary": {
        "signal": 446,
        "reduction": 12
      },
      "effect": {
        "when": "always",
        "if": "helper-out",
        "do": "taken%",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "operator",
      "secondary": {
        "payload": 10,
        "signal": 48
      }
    },
    {
      "id": "parasite",
      "name": "Parasite",
      "set": "load-balanced",
      "base": "firmware-shell",
      "level": 50,
      "primary": {
        "signal": 223,
        "regen": 48,
        "restore": 96
      },
      "effect": {
        "when": "always",
        "if": "helper-out",
        "do": "stat+",
        "stat": "leech",
        "value": 2
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "operator",
      "secondary": {
        "payload": 10,
        "signal": 40
      }
    },
    {
      "id": "core",
      "name": "Core",
      "set": "load-balanced",
      "base": "firmware-rootkit",
      "level": 50,
      "primary": {
        "damage": 25,
        "signal": 123
      },
      "effect": {
        "when": "hit",
        "if": "helper-out",
        "do": "crit%",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "crew"
        },
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "lean": "operator",
      "secondary": {
        "payload": 8,
        "clock": 8
      }
    },
    {
      "id": "floppy",
      "name": "Floppy",
      "set": "bootdisk",
      "base": "reverse-shell",
      "level": 1,
      "primary": {
        "signal": 10,
        "regen": 2,
        "restore": 10
      },
      "effect": {
        "when": "start",
        "do": "chit-fade",
        "value": 2,
        "text": "You start each fight with a ◆ that fades after 2 cycles."
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "relayking"
        },
        {
          "kind": "rare",
          "floor": [
            1,
            1
          ]
        }
      ]
    },
    {
      "id": "boot-sector",
      "name": "Boot Sector",
      "set": "bootdisk",
      "base": "one-liner",
      "level": 3,
      "primary": {
        "damage": 2,
        "signal": 11,
        "payload": 1.6
      },
      "effect": {
        "when": "hit",
        "if": "target-winding",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "relayking"
        },
        {
          "kind": "rare",
          "floor": [
            1,
            1
          ]
        }
      ]
    },
    {
      "id": "seed",
      "name": "Seed",
      "set": "hivemind",
      "base": "weaponized-exploit",
      "level": 6,
      "primary": {
        "damage": [
          8,
          11
        ]
      },
      "effect": {
        "when": "custom",
        "do": "burn+%",
        "value": 5,
        "text": "Your burns deal 5% more"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 2
        }
      ]
    },
    {
      "id": "swarm",
      "name": "Swarm",
      "set": "hivemind",
      "base": "cron-job",
      "level": 9,
      "primary": {
        "damage": 4,
        "signal": 18,
        "payload": 2
      },
      "effect": {
        "when": "custom",
        "do": "helper+%",
        "value": 5,
        "text": "Your helpers deal 5% more"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 2
        }
      ]
    },
    {
      "id": "carapace",
      "name": "Carapace",
      "set": "hivemind",
      "base": "root-shell",
      "level": 12,
      "primary": {
        "signal": 28,
        "regen": 5.9,
        "restore": 16
      },
      "effect": {
        "when": "burn",
        "do": "heal",
        "value": 1
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 2
        }
      ]
    },
    {
      "id": "queen",
      "name": "Queen",
      "set": "hivemind",
      "base": "implant",
      "level": 15,
      "primary": {
        "damage": 4,
        "signal": 21
      },
      "effect": {
        "when": "hit",
        "if": "helper-out",
        "do": "damage%",
        "value": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 2
        }
      ]
    },
    {
      "id": "timecard",
      "name": "Timecard",
      "set": "nightshift",
      "base": "cron-job",
      "level": 8,
      "primary": {
        "damage": 4,
        "signal": 17,
        "payload": 2
      },
      "effect": {
        "when": "always",
        "if": "unrested",
        "do": "stat+",
        "stat": "restore",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            1,
            2
          ]
        }
      ]
    },
    {
      "id": "night-light",
      "name": "Night Light",
      "set": "nightshift",
      "base": "vpn-cascade",
      "level": 11,
      "primary": {
        "signal": 57,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "if": "charged",
        "do": "taken%",
        "value": 15,
        "text": "Reduces the damage of a tell that lands on you by 15%."
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            1,
            2
          ]
        }
      ]
    },
    {
      "id": "thermos",
      "name": "Thermos",
      "set": "nightshift",
      "base": "implant",
      "level": 15,
      "primary": {
        "damage": 4,
        "signal": 21
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 1,
        "scale": "cycles",
        "cap": 2,
        "if": "unrested"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            1,
            2
          ]
        }
      ]
    },
    {
      "id": "psalter",
      "name": "Psalter",
      "set": "choirbook",
      "base": "cron-job",
      "level": 10,
      "primary": {
        "damage": 4,
        "signal": 19,
        "payload": 2
      },
      "effect": {
        "when": "hit",
        "if": "target-open",
        "do": "damage+",
        "value": 4
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "choir"
        },
        {
          "kind": "boss",
          "id": "repoman"
        }
      ]
    },
    {
      "id": "mirror",
      "name": "Mirror",
      "set": "choirbook",
      "base": "root-shell",
      "level": 13,
      "primary": {
        "signal": 29,
        "regen": 6.2,
        "restore": 16
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "taken%",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "choir"
        },
        {
          "kind": "boss",
          "id": "repoman"
        }
      ]
    },
    {
      "id": "keys",
      "name": "Keys",
      "set": "choirbook",
      "base": "exploit-chain",
      "level": 16,
      "primary": {
        "damage": [
          16,
          21
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-jammed",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "choir"
        },
        {
          "kind": "boss",
          "id": "repoman"
        }
      ]
    },
    {
      "id": "stitch",
      "name": "Stitch",
      "set": "patchwork",
      "base": "weaponized-exploit",
      "level": 10,
      "primary": {
        "damage": [
          10,
          14
        ]
      },
      "effect": {
        "when": "hit",
        "if": "first-use",
        "do": "damage+",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "strain",
          "lineage": "ransomware"
        }
      ]
    },
    {
      "id": "darn",
      "name": "Darn",
      "set": "patchwork",
      "base": "vpn-cascade",
      "level": 12,
      "primary": {
        "signal": 59,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "do": "stack",
        "stat": "sanitize",
        "value": 4,
        "cap": 12,
        "text": "Each attack that lands on you adds 4% Sanitize for the rest of the fight, up to 12%."
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "strain",
          "lineage": "worm"
        }
      ]
    },
    {
      "id": "hem",
      "name": "Hem",
      "set": "patchwork",
      "base": "root-shell",
      "level": 14,
      "primary": {
        "signal": 30,
        "regen": 6.4,
        "restore": 17
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 1,
        "scale": "missing",
        "cap": 3
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "strain",
          "lineage": "ghostroot"
        }
      ]
    },
    {
      "id": "seam",
      "name": "Seam",
      "set": "patchwork",
      "base": "implant",
      "level": 15,
      "primary": {
        "damage": 4,
        "signal": 21
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 2,
        "scale": "reads",
        "cap": 6
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "strain"
        }
      ]
    },
    {
      "id": "shortwave",
      "name": "Shortwave",
      "set": "lantern",
      "base": "vpn-cascade",
      "level": 12,
      "primary": {
        "signal": 59,
        "reduction": 2
      },
      "effect": {
        "when": "custom",
        "do": "credits%",
        "value": 10,
        "of": [
          "vault"
        ],
        "text": "Vaults you open pay 10% more credits."
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "courier"
        }
      ]
    },
    {
      "id": "logbook",
      "name": "Logbook",
      "set": "lantern",
      "base": "dropper",
      "level": 14,
      "primary": {
        "damage": 6,
        "signal": 28,
        "payload": 2.9
      },
      "effect": {
        "when": "custom",
        "do": "credits%",
        "value": 10,
        "of": [
          "cache"
        ],
        "text": "Caches you take pay 10% more credits"
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "courier"
        }
      ]
    },
    {
      "id": "antenna",
      "name": "Antenna",
      "set": "lantern",
      "base": "implant",
      "level": 15,
      "primary": {
        "damage": 4,
        "signal": 21
      },
      "effect": {
        "when": "custom",
        "do": "see-rare",
        "text": "You see a server's rare spawn on its map card"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "scavenge",
        "value": 5,
        "text": "+5% Scavenge"
      },
      "sources": [
        {
          "kind": "courier"
        }
      ]
    },
    {
      "id": "rotor",
      "name": "Rotor",
      "set": "glassceiling",
      "base": "exploit-chain",
      "level": 14,
      "primary": {
        "damage": [
          15,
          19
        ]
      },
      "effect": {
        "when": "hit",
        "if": "below-half",
        "do": "crit%",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "author",
          "id": "glassjaw"
        },
        {
          "kind": "boss",
          "id": "centrifuge"
        }
      ]
    },
    {
      "id": "quorum",
      "name": "Quorum",
      "set": "glassceiling",
      "base": "vpn-cascade",
      "level": 17,
      "primary": {
        "signal": 73,
        "reduction": 2
      },
      "effect": {
        "when": "always",
        "if": "below-25",
        "do": "stat+",
        "stat": "reduction",
        "value": 4
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "author",
          "id": "glassjaw"
        }
      ]
    },
    {
      "id": "ledger",
      "name": "Ledger",
      "set": "glassceiling",
      "base": "loader",
      "level": 20,
      "primary": {
        "damage": 10,
        "signal": 43,
        "payload": 4.1
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat+",
        "stat": "restore",
        "value": 15
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "author",
          "id": "glassjaw"
        }
      ]
    },
    {
      "id": "parachute",
      "name": "Parachute",
      "set": "glassceiling",
      "base": "implant",
      "level": 23,
      "primary": {
        "damage": 6,
        "signal": 28
      },
      "effect": {
        "when": "always",
        "if": "below-25",
        "do": "stat+",
        "stat": "regen",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "author",
          "id": "glassjaw"
        }
      ]
    },
    {
      "id": "pager",
      "name": "Pager",
      "set": "oncall",
      "base": "onion-circuit",
      "level": 18,
      "primary": {
        "signal": 88,
        "reduction": 3
      },
      "effect": {
        "when": "struck",
        "if": "charged",
        "do": "next-boost",
        "value": 25
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "shouldersurfer"
        },
        {
          "kind": "lair",
          "floor": 4
        }
      ]
    },
    {
      "id": "runbook",
      "name": "Runbook",
      "set": "oncall",
      "base": "loader",
      "level": 22,
      "primary": {
        "damage": 10,
        "signal": 46,
        "payload": 4.4
      },
      "effect": {
        "when": "custom",
        "do": "first-heal%",
        "value": 15,
        "text": "Your first heal each fight is 15% larger"
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "nightdesk"
        }
      ]
    },
    {
      "id": "failover",
      "name": "Rota",
      "set": "oncall",
      "base": "ghost-shell",
      "level": 26,
      "primary": {
        "signal": 73,
        "regen": 16,
        "restore": 31
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "heal%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "byzantine"
        }
      ]
    },
    {
      "id": "freezer",
      "name": "Freezer",
      "set": "coldstorage",
      "base": "restricted-shell-escape",
      "level": 19,
      "primary": {
        "signal": 47,
        "regen": 9,
        "restore": 23
      },
      "effect": {
        "when": "always",
        "if": "above-75",
        "do": "stat+",
        "stat": "regen",
        "value": 2
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "vault"
        }
      ]
    },
    {
      "id": "cold-cache",
      "name": "Cold Cache",
      "set": "coldstorage",
      "base": "implant",
      "level": 22,
      "primary": {
        "damage": 5,
        "signal": 27
      },
      "effect": {
        "when": "hit",
        "if": "above-75",
        "do": "crit%",
        "value": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "vault"
        }
      ]
    },
    {
      "id": "frost-line",
      "name": "Frost Line",
      "set": "coldstorage",
      "base": "onion-circuit",
      "level": 25,
      "primary": {
        "signal": 113,
        "reduction": 3
      },
      "effect": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 1,
        "if": "above-75",
        "text": "+1 Block while above 75% Integrity"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "vault"
        }
      ]
    },
    {
      "id": "punch-card",
      "name": "Punch Card",
      "set": "overtime",
      "base": "loader",
      "level": 22,
      "primary": {
        "damage": 10,
        "signal": 46,
        "payload": 4.4
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "stat+",
        "stat": "clock",
        "value": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "quarantine"
        }
      ]
    },
    {
      "id": "time-clock",
      "name": "Time Clock",
      "set": "overtime",
      "base": "implant",
      "level": 24,
      "primary": {
        "damage": 6,
        "signal": 29
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "stat+",
        "stat": "crit",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "cascade"
        }
      ]
    },
    {
      "id": "late-pass",
      "name": "Late Pass",
      "set": "overtime",
      "base": "mixnet",
      "level": 26,
      "primary": {
        "signal": 142,
        "reduction": 4
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "stat+",
        "stat": "reduction",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "sweep"
        }
      ]
    },
    {
      "id": "coffee-run",
      "name": "Coffee Run",
      "set": "overtime",
      "base": "wormable",
      "level": 28,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "effect": {
        "when": "hit",
        "if": "late",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "chase"
        }
      ]
    },
    {
      "id": "cache-line",
      "name": "Cache Line",
      "set": "burstbuffer",
      "base": "zero-click",
      "level": 25,
      "primary": {
        "damage": [
          27,
          34
        ]
      },
      "effect": {
        "when": "hit",
        "if": "early",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "rare"
        }
      ]
    },
    {
      "id": "prefetch",
      "name": "Prefetch",
      "set": "burstbuffer",
      "base": "polymorphic-engine",
      "level": 28,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6.4
      },
      "effect": {
        "when": "custom",
        "do": "opener%",
        "value": 8,
        "n": 1,
        "text": "Your first skill each fight deals 8% more"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "rare"
        }
      ]
    },
    {
      "id": "flush",
      "name": "Flush",
      "set": "burstbuffer",
      "base": "implant",
      "level": 31,
      "primary": {
        "damage": 7,
        "signal": 36
      },
      "effect": {
        "when": "crit",
        "do": "buff",
        "stat": "clock",
        "value": 6,
        "cycles": 2
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "rare"
        }
      ]
    },
    {
      "id": "standby",
      "name": "Standby",
      "set": "hotspare",
      "base": "ghost-shell",
      "level": 28,
      "primary": {
        "signal": 77,
        "regen": 17,
        "restore": 33
      },
      "effect": {
        "when": "always",
        "if": "below-25",
        "do": "heal%",
        "value": 30
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "takeover"
        }
      ]
    },
    {
      "id": "failback",
      "name": "Failback",
      "set": "hotspare",
      "base": "implant",
      "level": 32,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat+",
        "stat": "crit",
        "value": 10
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "takeover"
        }
      ]
    },
    {
      "id": "node",
      "name": "Node",
      "set": "mesh",
      "base": "mixnet",
      "level": 31,
      "primary": {
        "signal": 166,
        "reduction": 5
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "crew",
        "cap": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "crew"
        }
      ]
    },
    {
      "id": "link",
      "name": "Link",
      "set": "mesh",
      "base": "living-off-the-land",
      "level": 34,
      "primary": {
        "damage": 20,
        "signal": 87,
        "payload": 9.5
      },
      "effect": {
        "when": "custom",
        "do": "heal+%",
        "value": 5,
        "text": "Heals you cast are 5% larger"
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "crew"
        }
      ]
    },
    {
      "id": "hub",
      "name": "Hub",
      "set": "mesh",
      "base": "bootkit",
      "level": 37,
      "primary": {
        "damage": 12.8,
        "signal": 64
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 2,
        "scale": "crew",
        "cap": 6
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "crew"
        }
      ]
    },
    {
      "id": "index",
      "name": "Index",
      "set": "deeparchive",
      "base": "living-off-the-land",
      "level": 37,
      "primary": {
        "damage": 22,
        "signal": 94,
        "payload": 10.3
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "crit",
        "value": 2,
        "scale": "reads",
        "cap": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "vault",
          "floor": [
            7,
            8
          ]
        }
      ]
    },
    {
      "id": "spine",
      "name": "Spine",
      "set": "deeparchive",
      "base": "ring-zero-shell",
      "level": 39,
      "primary": {
        "signal": 122,
        "regen": 26.3,
        "restore": 53
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "cycles",
        "cap": 4
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "vault",
          "floor": [
            7,
            8
          ]
        }
      ]
    },
    {
      "id": "folio",
      "name": "Folio",
      "set": "deeparchive",
      "base": "sandbox-escape",
      "level": 41,
      "primary": {
        "damage": [
          59,
          74
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-healthiest",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "vault",
          "floor": [
            7,
            8
          ]
        }
      ]
    },
    {
      "id": "vellum",
      "name": "Vellum",
      "set": "deeparchive",
      "base": "firmware-rootkit",
      "level": 43,
      "primary": {
        "damage": 17,
        "signal": 85
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "do": "taken%",
        "over": 20,
        "value": 15,
        "text": "Reduces the damage of an attack that would take more than 20% of your max health by 15%."
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "vault",
          "floor": [
            7,
            8
          ]
        }
      ]
    },
    {
      "id": "bedrock-plate",
      "name": "Bedrock Plate",
      "set": "bedrock",
      "base": "firmware-shell",
      "level": 43,
      "primary": {
        "signal": 154,
        "regen": 33,
        "restore": 66
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "stat+",
        "stat": "reduction",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ]
    },
    {
      "id": "core-sample",
      "name": "Core Sample",
      "set": "bedrock",
      "base": "firmware-rootkit",
      "level": 45,
      "primary": {
        "damage": 18,
        "signal": 89
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "crit",
        "value": 2,
        "scale": "missing",
        "cap": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ]
    },
    {
      "id": "pick",
      "name": "Pick",
      "set": "bedrock",
      "base": "hypervisor-escape",
      "level": 47,
      "primary": {
        "damage": [
          78,
          97
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-wearing",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ]
    },
    {
      "id": "survey",
      "name": "Survey",
      "set": "bedrock",
      "base": "covert-channel",
      "level": 49,
      "primary": {
        "signal": 354,
        "reduction": 10
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "crit",
        "value": 2,
        "scale": "standing",
        "cap": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ]
    },
    {
      "id": "underwriters-seal",
      "name": "Underwriter's Seal",
      "base": "onion-circuit",
      "level": 24,
      "primary": {
        "signal": 164,
        "reduction": 4
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "do": "next-boost",
        "over": 25,
        "value": 30,
        "text": "Makes your next heal or shield 30% larger when an attack lands for more than 25% of your max health."
      },
      "sources": [
        {
          "kind": "store"
        }
      ],
      "flavour": "Coverage confirmed. Terms apply.",
      "secondary": {
        "regen": 5,
        "evasion": 5
      },
      "why": "Answer a big hit with a bigger heal or shield."
    },
    {
      "id": "glassjaw-sucker-punch",
      "name": "GLASSJAW Sucker Punch",
      "base": "zero-click",
      "level": 24,
      "primary": {
        "damage": [
          49,
          59
        ]
      },
      "downside": {
        "reduction": -2,
        "signal": -15
      },
      "sources": [
        {
          "kind": "contract",
          "id": "glassjaw"
        }
      ],
      "flavour": "Hit first. Don't stick around.",
      "effect": {
        "when": "hit",
        "if": "target-unacted",
        "do": "crit-damage%",
        "value": 30
      },
      "secondary": {
        "crit": 7,
        "critDamage": 14
      },
      "why": "Crit parts before they attack."
    },
    {
      "id": "black-ledger",
      "name": "Black Ledger",
      "base": "implant",
      "level": 26,
      "primary": {
        "damage": 12,
        "signal": 52
      },
      "secondary": {
        "critDamage": 6
      },
      "effect": {
        "when": "hit",
        "do": "crit%",
        "value": 5,
        "scale": "broken"
      },
      "sources": [
        {
          "kind": "story",
          "id": "ledger"
        }
      ],
      "flavour": "Fourteen months of payouts. You read it.",
      "why": "Crit more with every part you break."
    },
    {
      "id": "deadmans-switch",
      "name": "Deadman's Switch",
      "base": "mixnet",
      "level": 28,
      "primary": {
        "signal": 195,
        "reduction": 5
      },
      "effect": {
        "when": "disconnect",
        "do": "jackout",
        "limit": "cooldown",
        "cooldown": 90
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        }
      ],
      "flavour": "If I go down, I go down warm.",
      "secondary": {
        "regen": 6,
        "evasion": 5
      },
      "why": "Jack out when your Integrity hits 0."
    },
    {
      "id": "zero-cool",
      "name": "Zero Cool",
      "base": "wormable",
      "level": 30,
      "primary": {
        "damage": [
          54,
          66
        ]
      },
      "secondary": {
        "crit": 8
      },
      "effect": {
        "when": "hit",
        "if": "target-open",
        "do": "crit%",
        "value": 30
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        }
      ],
      "flavour": "Hack the planet.",
      "why": "Answer a tell, then crit the Open part."
    },
    {
      "id": "ouroboros-loop",
      "name": "Ouroboros Loop",
      "base": "ghost-shell",
      "level": 32,
      "primary": {
        "signal": 112,
        "regen": 25
      },
      "secondary": {
        "clock": 12
      },
      "downside": {
        "regen": -5
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat-x2",
        "stat": "clock"
      },
      "sources": [
        {
          "kind": "rogue",
          "id": "gauntlet",
          "layer": 3
        }
      ],
      "flavour": "The end feeds the beginning.",
      "why": "Speed up below half."
    },
    {
      "id": "crown-packet",
      "name": "Crown Packet",
      "base": "proof-of-concept",
      "level": 3,
      "primary": {
        "damage": [
          8,
          10
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-winding",
        "do": "damage%",
        "value": 15
      },
      "sources": [
        {
          "kind": "boss",
          "id": "relayking"
        }
      ],
      "flavour": "It still thinks it decides where everything goes.",
      "secondary": {
        "crit": 4,
        "critDamage": 5
      },
      "why": "Hit each part on the cycle it attacks."
    },
    {
      "id": "hop-limit",
      "name": "Hop Limit",
      "base": "reverse-shell",
      "level": 3,
      "primary": {
        "signal": 14,
        "regen": 3.1
      },
      "effect": {
        "when": "struck",
        "do": "restore%",
        "value": 2
      },
      "sources": [
        {
          "kind": "boss",
          "id": "relayking"
        }
      ],
      "flavour": "Each hop takes one off its count. At zero it drops, wherever it is.",
      "secondary": {
        "reduction": 1,
        "evasion": 2
      },
      "why": "Heal a little from every hit you take."
    },
    {
      "id": "squatters-rights",
      "name": "Squatter's Rights",
      "base": "open-proxy",
      "level": 4,
      "primary": {
        "signal": 31,
        "reduction": 1
      },
      "effect": {
        "when": "start",
        "do": "chit-fade",
        "value": 4,
        "text": "You start each fight with a ◆ that fades after 4 cycles."
      },
      "sources": [
        {
          "kind": "boss",
          "id": "resident"
        }
      ],
      "flavour": "It lived here first. Now you do.",
      "secondary": {
        "regen": 2,
        "evasion": 2
      },
      "why": "Start every fight behind a ◆."
    },
    {
      "id": "eviction-notice",
      "name": "Eviction Notice",
      "base": "proof-of-concept",
      "level": 4,
      "primary": {
        "damage": [
          10,
          11
        ]
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "break",
        "do": "refund",
        "value": 1
      },
      "sources": [
        {
          "kind": "boss",
          "id": "resident"
        }
      ],
      "flavour": "Thirty days. Or thirty cycles.",
      "why": "Break parts to bring your skills back sooner."
    },
    {
      "id": "standing-order",
      "name": "Standing Order",
      "base": "cron-job",
      "level": 6,
      "primary": {
        "damage": 4,
        "signal": 18,
        "payload": 2
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "hit",
        "if": "even-cycle",
        "do": "damage%",
        "value": 20
      },
      "sources": [
        {
          "kind": "boss",
          "id": "pagenine"
        }
      ],
      "flavour": "Debited on the first of every month for thirty years.",
      "why": "Time your big hits to the even cycles."
    },
    {
      "id": "beneficiary",
      "name": "Beneficiary",
      "base": "tty-upgrade",
      "level": 6,
      "primary": {
        "signal": 22,
        "regen": 5
      },
      "secondary": {
        "evasion": 2
      },
      "effect": {
        "when": "struck",
        "if": "below-half",
        "do": "restore%",
        "value": 3,
        "every": 3,
        "text": "Heals you for 3% of your max health when an attack lands on you while you are below half health. Once every 3 cycles."
      },
      "sources": [
        {
          "kind": "boss",
          "id": "pagenine"
        }
      ],
      "flavour": "The beneficiary line on Anton Marr's policy is blank.",
      "why": "Heal back from hits you take below half."
    },
    {
      "id": "lien",
      "name": "Lien",
      "base": "cron-job",
      "level": 8,
      "primary": {
        "damage": 4,
        "signal": 19
      },
      "effect": {
        "when": "hit",
        "if": "target-armored",
        "do": "crit%",
        "value": 15
      },
      "sources": [
        {
          "kind": "boss",
          "id": "repoman"
        }
      ],
      "flavour": "Everything it touches already belongs to someone.",
      "secondary": {
        "crit": 4,
        "critDamage": 7
      },
      "why": "Crit armored parts."
    },
    {
      "id": "repossessed-key",
      "name": "Repossessed Key",
      "base": "tty-upgrade",
      "level": 8,
      "primary": {
        "signal": 20,
        "regen": 5
      },
      "effect": {
        "when": "always",
        "if": "shielded",
        "do": "stat+",
        "stat": "regen",
        "value": 4
      },
      "sources": [
        {
          "kind": "boss",
          "id": "repoman"
        }
      ],
      "flavour": "He took it back. You took it back again.",
      "secondary": {
        "reduction": 1,
        "evasion": 3
      },
      "why": "Regen behind your shield."
    },
    {
      "id": "choirboy",
      "name": "Choirboy",
      "base": "socks-tunnel",
      "level": 10,
      "primary": {
        "signal": 63,
        "reduction": 2
      },
      "effect": {
        "when": "custom",
        "do": "blind-short"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "choir"
        }
      ],
      "flavour": "Tuned to the machine's hum, which is B flat everywhere in the city.",
      "secondary": {
        "regen": 3,
        "evasion": 3
      },
      "why": "Shake off Scrambles faster."
    },
    {
      "id": "hollow-note",
      "name": "Hollow Note",
      "base": "weaponized-exploit",
      "level": 10,
      "primary": {
        "damage": [
          14,
          17
        ]
      },
      "effect": {
        "when": "hit",
        "if": "odd-cycle",
        "do": "damage%",
        "value": 30
      },
      "sources": [
        {
          "kind": "boss",
          "id": "choir"
        }
      ],
      "flavour": "Hit on the off-beat, where the echo isn't.",
      "secondary": {
        "crit": 5,
        "critDamage": 8
      },
      "why": "Save big hits for odd cycles."
    },
    {
      "id": "tracking-pixel",
      "name": "Tracking Pixel",
      "base": "one-liner",
      "level": 3,
      "lean": "phantom",
      "primary": {
        "damage": 2,
        "signal": 11
      },
      "secondary": {
        "accuracy": 3
      },
      "effect": {
        "when": "hit",
        "if": "target-tagged",
        "do": "damage%",
        "value": 25
      },
      "sources": [
        {
          "kind": "sprawl"
        },
        {
          "kind": "vault",
          "layer": 1
        }
      ],
      "flavour": "One transparent pixel. It sees everything.",
      "why": "Tag a part, then hit it, as a Phantom."
    },
    {
      "id": "slow-drip",
      "name": "Slow Drip",
      "base": "proof-of-concept",
      "level": 4,
      "lean": "payload",
      "primary": {
        "damage": [
          9,
          10
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-burning",
        "do": "crit%",
        "value": 25
      },
      "sources": [
        {
          "kind": "sprawl"
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "It skims a hundredth of a credit off every trade on the Backhaul. Nobody has filed a claim.",
      "secondary": {
        "crit": 4,
        "critDamage": 6
      },
      "why": "Burn a part, then crit it, as a Payload."
    },
    {
      "id": "spearphish",
      "name": "Spearphish",
      "base": "weaponized-exploit",
      "level": 7,
      "lean": "phantom",
      "primary": {
        "damage": [
          11,
          13
        ]
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "always",
        "do": "skill-cd",
        "skill": "tag",
        "value": 1
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 2
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "Addressed to them by name. They always open it.",
      "why": "Tag more often as a Phantom."
    },
    {
      "id": "jackhammer",
      "name": "Jackhammer",
      "base": "weaponized-exploit",
      "level": 5,
      "lean": "demolitionist",
      "primary": {
        "damage": [
          10,
          12
        ]
      },
      "effect": {
        "when": "always",
        "do": "skill-cd",
        "skill": "flood",
        "value": 1
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 1
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "Kestrel's demolition crews use it on racks nobody pays for.",
      "secondary": {
        "clock": 4,
        "crit": 4
      },
      "why": "Flood more often as a Demolitionist."
    },
    {
      "id": "shrapnel",
      "name": "Shrapnel",
      "base": "cron-job",
      "level": 8,
      "lean": "overclocker",
      "primary": {
        "damage": 4,
        "signal": 17
      },
      "effect": {
        "when": "break",
        "do": "heal",
        "value": 6
      },
      "sources": [
        {
          "kind": "sprawl"
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "What's left of them patches what's left of you.",
      "secondary": {
        "crit": 4,
        "payload": 3
      },
      "why": "Heal on every break as an Overclocker."
    },
    {
      "id": "uptime-sla",
      "name": "Uptime SLA",
      "base": "socks-tunnel",
      "level": 6,
      "lean": "warden",
      "primary": {
        "signal": 45,
        "reduction": 1
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat+",
        "stat": "reduction",
        "value": 2
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 1
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "Five nines. You are the nines.",
      "secondary": {
        "regen": 2,
        "evasion": 3
      },
      "why": "Hold the line below half as a Warden."
    },
    {
      "id": "hot-patch",
      "name": "Hot Patch",
      "base": "reverse-shell",
      "level": 4,
      "lean": "sysop",
      "primary": {
        "signal": 13,
        "regen": 3
      },
      "effect": {
        "when": "always",
        "do": "skill-cd",
        "skill": "patch",
        "value": 2
      },
      "sources": [
        {
          "kind": "sprawl"
        }
      ],
      "flavour": "Applied live, because a reboot cancels every trade in flight.",
      "secondary": {
        "clock": 3,
        "crit": 4
      },
      "why": "Patch more often as a Sysop."
    },
    {
      "id": "thread-pool",
      "name": "Worker Pool",
      "base": "cron-job",
      "level": 5,
      "lean": "herder",
      "primary": {
        "damage": 2,
        "signal": 15
      },
      "effect": {
        "when": "hit",
        "if": "target-burning",
        "do": "helper%",
        "value": 20
      },
      "sources": [
        {
          "kind": "sprawl"
        },
        {
          "kind": "vault",
          "layer": 1
        }
      ],
      "flavour": "Workers waiting. Always one more.",
      "secondary": {
        "payload": 2,
        "crit": 4
      },
      "why": "Send helpers at the parts you've burned, as a Herder."
    },
    {
      "id": "fork-handle",
      "name": "Fork Handle",
      "base": "tty-upgrade",
      "level": 9,
      "lean": "hijacker",
      "primary": {
        "signal": 21,
        "regen": 4
      },
      "effect": {
        "when": "always",
        "do": "skill-cd",
        "skill": "botnet",
        "value": 2
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 2
        },
        {
          "kind": "rogue"
        }
      ],
      "flavour": "Four candles. Four thousand processes.",
      "secondary": {
        "clock": 4,
        "crit": 5
      },
      "why": "Botnet more often as a Hijacker."
    },
    {
      "id": "foremans-lanyard",
      "name": "Foreman's Lanyard",
      "base": "socks-tunnel",
      "level": 7,
      "primary": {
        "signal": 46,
        "reduction": 1
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "taken%",
        "value": 6
      },
      "sources": [
        {
          "kind": "boss",
          "id": "foreman"
        }
      ],
      "flavour": "Signed out to a night foreman in 2079. Nobody signed it back in.",
      "secondary": {
        "regen": 2,
        "evasion": 3
      },
      "why": "Take less from long fights' later cycles."
    },
    {
      "id": "overtime",
      "name": "Time and a Half",
      "base": "cron-job",
      "level": 7,
      "primary": {
        "damage": 4,
        "signal": 16
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 2,
        "scale": "cycles",
        "cap": 30
      },
      "sources": [
        {
          "kind": "boss",
          "id": "foreman"
        }
      ],
      "flavour": "The longer the shift, the worse it gets for them.",
      "secondary": {
        "crit": 4,
        "payload": 2
      },
      "why": "Grow stronger the longer a fight runs."
    },
    {
      "id": "thermal-paste",
      "name": "Thermal Paste",
      "base": "weaponized-exploit",
      "level": 8,
      "primary": {
        "damage": [
          11,
          14
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-tagged",
        "do": "crit%",
        "value": 30
      },
      "sources": [
        {
          "kind": "boss",
          "id": "heatsink"
        }
      ],
      "flavour": "A thin layer, exactly where the heat goes.",
      "secondary": {
        "crit": 4,
        "critDamage": 7
      },
      "why": "Tag a part, then crit it."
    },
    {
      "id": "fan-curve",
      "name": "Fan Curve",
      "base": "tty-upgrade",
      "level": 8,
      "primary": {
        "signal": 19,
        "regen": 5
      },
      "effect": {
        "when": "custom",
        "do": "burn-grow",
        "value": 2
      },
      "sources": [
        {
          "kind": "boss",
          "id": "heatsink"
        }
      ],
      "flavour": "Spins up when it gets hot. It always gets hot.",
      "secondary": {
        "payload": 3,
        "crit": 4
      },
      "why": "Let your burns grow over a long fight."
    },
    {
      "id": "cold-wallet",
      "name": "Cold Wallet",
      "base": "socks-tunnel",
      "level": 9,
      "primary": {
        "signal": 54,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "do": "crit-normal"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "coldwallet"
        }
      ],
      "flavour": "Its keys were in a Brandt & Vey safe-deposit box, which froze with the bank.",
      "secondary": {
        "crit": 5,
        "critDamage": 8
      },
      "why": "Take no crits from the virus."
    },
    {
      "id": "air-gap",
      "name": "Air Gap",
      "base": "tty-upgrade",
      "level": 9,
      "primary": {
        "signal": 21,
        "regen": 4
      },
      "secondary": {
        "evasion": 4
      },
      "effect": {
        "when": "custom",
        "do": "encrypt-half"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "coldwallet"
        }
      ],
      "flavour": "Nothing touches it. Nothing touches you.",
      "why": "Fight viruses that encrypt you."
    },
    {
      "id": "hashboard",
      "name": "Hashboard",
      "base": "cron-job",
      "level": 7,
      "primary": {
        "damage": 5,
        "signal": 15
      },
      "effect": {
        "when": "break",
        "do": "refund-skill"
      },
      "sources": [
        {
          "kind": "farm"
        }
      ],
      "flavour": "Pulled warm out of a dead rig. Still hashing.",
      "secondary": {
        "clock": 4,
        "crit": 4
      },
      "why": "Break a part to fire that skill again."
    },
    {
      "id": "dead-pool",
      "name": "Dead Pool",
      "base": "weaponized-exploit",
      "level": 8,
      "primary": {
        "damage": [
          12,
          15
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-below-half",
        "do": "damage%",
        "value": 30
      },
      "sources": [
        {
          "kind": "farm"
        }
      ],
      "flavour": "Since 2061 it has paid every block to a Kessler farm's owner, who died in the Cascade.",
      "secondary": {
        "crit": 4,
        "critDamage": 7
      },
      "why": "Finish parts below half."
    },
    {
      "id": "tripwire",
      "name": "Tripwire",
      "base": "reverse-shell",
      "level": 6,
      "primary": {
        "signal": 13,
        "regen": 3
      },
      "secondary": {
        "evasion": 3
      },
      "effect": {
        "when": "struck",
        "if": "charged",
        "do": "stack",
        "stat": "evasion",
        "value": 5,
        "cap": 15,
        "text": "Each tell that lands on you adds 5% Evasion for the rest of the fight, up to 15%."
      },
      "sources": [
        {
          "kind": "invasion"
        }
      ],
      "flavour": "It goes off before they know it is there.",
      "why": "Let tells land and dodge what follows."
    },
    {
      "id": "honeynet",
      "name": "Honeynet",
      "base": "dropper",
      "level": 14,
      "primary": {
        "damage": 6,
        "signal": 28,
        "payload": 3
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "crit",
        "do": "buff",
        "stat": "evasion",
        "value": 6,
        "cycles": 2
      },
      "sources": [
        {
          "kind": "invasion"
        }
      ],
      "flavour": "Every box on it is bait, and every one of them is listening.",
      "why": "Crit, then dodge for two cycles."
    },
    {
      "id": "sinkhole",
      "name": "Sinkhole",
      "base": "zero-click",
      "level": 24,
      "primary": {
        "damage": [
          26,
          33
        ]
      },
      "secondary": {
        "accuracy": 4
      },
      "effect": {
        "when": "hit",
        "if": "any-tell",
        "do": "damage%",
        "value": 15
      },
      "sources": [
        {
          "kind": "invasion"
        }
      ],
      "flavour": "Point their traffic at nothing and watch it fall in.",
      "why": "Hit hard while any part winds up a tell."
    },
    {
      "id": "rowhammer",
      "name": "Rowhammer",
      "base": "zero-click",
      "level": 18,
      "lean": "breaker",
      "primary": {
        "damage": [
          21,
          27
        ]
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "custom",
        "do": "patch-slow",
        "value": 3
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        },
        {
          "kind": "rogue",
          "layer": 3
        }
      ],
      "flavour": "Hammer one row hard enough and the next one gives.",
      "why": "Keep parts bare after you strip them, as a Breaker."
    },
    {
      "id": "ctrl-c",
      "name": "Ctrl-C",
      "base": "loader",
      "level": 20,
      "primary": {
        "damage": 10,
        "signal": 43,
        "payload": 4
      },
      "secondary": {
        "clock": 6
      },
      "effect": {
        "when": "answer",
        "do": "repeat",
        "value": 1,
        "share": 30,
        "text": "When you answer a tell, your next damaging skill hits again for 30% of its damage."
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        },
        {
          "kind": "guard",
          "id": "tracer"
        }
      ],
      "flavour": "The oldest interrupt there is.",
      "why": "Answer a tell, then fire your big skill."
    },
    {
      "id": "slammer",
      "name": "Slammer",
      "base": "loader",
      "level": 22,
      "lean": "payload",
      "primary": {
        "damage": 10,
        "signal": 46,
        "payload": 6
      },
      "effect": {
        "when": "custom",
        "do": "burn-jump"
      },
      "sources": [
        {
          "kind": "rogue",
          "layer": 3
        },
        {
          "kind": "vault",
          "layer": 3
        }
      ],
      "flavour": "376 bytes. Ten minutes. Everyone.",
      "secondary": {
        "crit": 7,
        "reduction": 2
      },
      "why": "Carry burns over to the next part, as a Payload."
    },
    {
      "id": "log4shell",
      "name": "Log4Shell",
      "base": "zero-click",
      "level": 24,
      "lean": "demolitionist",
      "primary": {
        "damage": [
          26,
          33
        ]
      },
      "secondary": {
        "accuracy": 3
      },
      "effect": {
        "when": "break",
        "do": "break-hit",
        "value": 22
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        },
        {
          "kind": "guard",
          "id": "shredder"
        }
      ],
      "flavour": "It was only ever meant to write a log line.",
      "why": "Break a part to hit a tell, as a Demolitionist."
    },
    {
      "id": "spectre",
      "name": "Spectre",
      "base": "restricted-shell-escape",
      "level": 26,
      "primary": {
        "signal": 52,
        "regen": 10,
        "restore": 25
      },
      "secondary": {
        "evasion": 3
      },
      "downside": {
        "regen": -5
      },
      "effect": {
        "when": "always",
        "do": "tell-hits"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 3
        },
        {
          "kind": "rogue",
          "layer": 3
        }
      ],
      "flavour": "It read what it was never meant to, before anything checked.",
      "why": "Cut a part's move, then hit it Open."
    },
    {
      "id": "bulletproof-host",
      "name": "Bulletproof Host",
      "base": "mixnet",
      "level": 28,
      "lean": "bastion",
      "primary": {
        "signal": 152,
        "reduction": 4
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "stat-x2",
        "stat": "reduction"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 4
        },
        {
          "kind": "rogue",
          "layer": 3
        }
      ],
      "flavour": "Abuse reports go to a fax machine in a basement.",
      "secondary": {
        "regen": 6,
        "evasion": 5
      },
      "why": "Block hard while a tell winds up, as a Bastion."
    },
    {
      "id": "hot-reload",
      "name": "Hot Reload",
      "base": "implant",
      "level": 30,
      "lean": "overclocker",
      "primary": {
        "damage": 9,
        "signal": 47
      },
      "secondary": {
        "crit": 4
      },
      "downside": {
        "signal": -10
      },
      "effect": {
        "when": "crit",
        "do": "refund-skill"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 4
        },
        {
          "kind": "rogue",
          "layer": 4
        }
      ],
      "flavour": "Swap the code while it runs. Nobody restarts anything.",
      "why": "Crit to fire that skill again, as an Overclocker."
    },
    {
      "id": "interrupt-vector",
      "name": "Interrupt Vector",
      "base": "polymorphic-engine",
      "level": 32,
      "lean": "warden",
      "primary": {
        "damage": 17,
        "signal": 73,
        "payload": 7.8
      },
      "secondary": {
        "reduction": 2
      },
      "effect": {
        "when": "answer",
        "do": "chit-fade",
        "value": 2,
        "text": "When you answer a tell, you gain a ◆ that fades after 2 cycles."
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 4
        },
        {
          "kind": "guard",
          "id": "bouncer"
        }
      ],
      "flavour": "Every handler you ever wrote, pointed at one address.",
      "why": "Answer tells to take ◆, as a Warden."
    },
    {
      "id": "blue-pill",
      "name": "Blue Pill",
      "base": "ghost-shell",
      "level": 34,
      "primary": {
        "signal": 66,
        "regen": 14,
        "restore": 28
      },
      "secondary": {
        "sanitize": 8
      },
      "effect": {
        "when": "struck",
        "if": "charged",
        "do": "halve"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 4
        },
        {
          "kind": "rogue",
          "layer": 4
        }
      ],
      "flavour": "The machine runs inside something it cannot see.",
      "why": "Take tells at half."
    },
    {
      "id": "shellshock",
      "name": "Shellshock",
      "base": "wormable",
      "level": 38,
      "lean": "breaker",
      "primary": {
        "damage": [
          34,
          42
        ]
      },
      "downside": {
        "crit": -3
      },
      "effect": {
        "when": "hit",
        "do": "shatter"
      },
      "sources": [
        {
          "kind": "vault",
          "layer": 4
        },
        {
          "kind": "rogue",
          "layer": 4
        }
      ],
      "flavour": "Bash would run anything you put after the function.",
      "secondary": {
        "crit": 10,
        "critDamage": 19
      },
      "why": "Strip ◆ twice as fast, as a Breaker."
    },
    {
      "id": "null-byte",
      "name": "Null Byte",
      "base": "weaponized-exploit",
      "level": 5,
      "primary": {
        "damage": [
          9,
          12
        ]
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "hit",
        "if": "target-open",
        "do": "damage%",
        "value": 35
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "One zero in the right place, and the string ends.",
      "why": "Answer a tell, then hit the Open part hard."
    },
    {
      "id": "canary-token",
      "name": "Canary Token",
      "base": "tty-upgrade",
      "level": 6,
      "primary": {
        "signal": 17,
        "regen": 4
      },
      "secondary": {
        "sync": 3
      },
      "effect": {
        "when": "custom",
        "do": "warn-early",
        "value": 1
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Somebody touched it. You heard.",
      "why": "See every tell a cycle sooner."
    },
    {
      "id": "ping-of-death",
      "name": "Ping of Death",
      "base": "cron-job",
      "level": 7,
      "primary": {
        "damage": 4,
        "signal": 16
      },
      "effect": {
        "when": "answer",
        "do": "read-hit",
        "value": 10
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "One packet, far too large to be polite.",
      "secondary": {
        "crit": 4,
        "payload": 2
      },
      "why": "Answer tells to damage the part."
    },
    {
      "id": "lockpick",
      "name": "Lockpick",
      "base": "cron-job",
      "level": 8,
      "primary": {
        "damage": 4,
        "signal": 17
      },
      "secondary": {
        "accuracy": 3
      },
      "effect": {
        "when": "custom",
        "do": "lock-crush",
        "value": 100
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ransomware"
        }
      ],
      "flavour": "For the rack doors on Coldline, which rust shut between visits.",
      "why": "Crack Mutex locks and Lockbox wards."
    },
    {
      "id": "reflector",
      "name": "Reflector",
      "base": "tty-upgrade",
      "level": 9,
      "primary": {
        "signal": 21,
        "regen": 4
      },
      "effect": {
        "when": "custom",
        "do": "mimic-turn",
        "value": 50
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ghostroot"
        }
      ],
      "flavour": "It wanted to copy you. It got a copy of itself.",
      "secondary": {
        "reduction": 1,
        "evasion": 3
      },
      "why": "Turn a Mimic's playback against it."
    },
    {
      "id": "fork-reaper",
      "name": "Fork Reaper",
      "base": "weaponized-exploit",
      "level": 10,
      "primary": {
        "damage": [
          14,
          17
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-fragment",
        "do": "damage%",
        "value": 60
      },
      "sources": [
        {
          "kind": "native",
          "tag": "worm"
        }
      ],
      "flavour": "kill -9 on everything with the same parent.",
      "secondary": {
        "crit": 5,
        "critDamage": 8
      },
      "why": "Cut down a virus's fragments."
    },
    {
      "id": "watchlist",
      "name": "Watchlist",
      "base": "vpn-cascade",
      "level": 11,
      "primary": {
        "signal": 57,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "if": "charged",
        "do": "restore%",
        "value": 6,
        "text": "Heals you for 6% of your max health when a tell lands on you."
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Ferrante wrote the strings down in pencil every night for eighteen years.",
      "secondary": {
        "regen": 3,
        "evasion": 3
      },
      "why": "Heal from the tells you take."
    },
    {
      "id": "irq-line",
      "name": "IRQ Line",
      "base": "dropper",
      "level": 12,
      "primary": {
        "damage": 6,
        "signal": 26
      },
      "secondary": {
        "clock": 4
      },
      "effect": {
        "when": "always",
        "do": "skill-cd",
        "skill": "sigint",
        "value": 3
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Your interrupt, at the front of the queue.",
      "why": "Interrupt more often with SIGINT."
    },
    {
      "id": "read-receipt",
      "name": "Read Receipt",
      "base": "root-shell",
      "level": 13,
      "primary": {
        "signal": 29,
        "regen": 6.2
      },
      "effect": {
        "when": "custom",
        "do": "open-long",
        "value": 1
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Seen 02:14. It knows you know.",
      "secondary": {
        "clock": 4,
        "crit": 5
      },
      "why": "Keep answered parts Open a cycle longer."
    },
    {
      "id": "split-brain",
      "name": "Split Brain",
      "base": "exploit-chain",
      "level": 14,
      "primary": {
        "damage": [
          17,
          21
        ]
      },
      "secondary": {
        "crit": 3
      },
      "effect": {
        "when": "custom",
        "do": "no-reboot"
      },
      "sources": [
        {
          "kind": "native",
          "tag": "worm"
        }
      ],
      "flavour": "Two nodes, each sure the other one died.",
      "why": "Keep a broken twin down."
    },
    {
      "id": "rootless",
      "name": "Rootless",
      "base": "implant",
      "level": 15,
      "primary": {
        "damage": 4,
        "signal": 21
      },
      "effect": {
        "when": "hit",
        "if": "moment",
        "do": "damage%",
        "value": 25
      },
      "sources": [
        {
          "kind": "native",
          "tag": "skills"
        }
      ],
      "flavour": "No uid, no gid, no hesitation.",
      "secondary": {
        "crit": 6,
        "reduction": 1
      },
      "why": "Fire each skill in its moment."
    },
    {
      "id": "write-blocker",
      "name": "Write Blocker",
      "base": "vpn-cascade",
      "level": 16,
      "primary": {
        "signal": 75,
        "reduction": 2
      },
      "secondary": {
        "sanitize": 6
      },
      "effect": {
        "when": "custom",
        "do": "seal-proof"
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Read all you want. Nothing gets written back.",
      "why": "Keep your ◆ and shield through a seal."
    },
    {
      "id": "policy-engine",
      "name": "Policy Engine",
      "base": "loader",
      "level": 18,
      "primary": {
        "damage": 9,
        "signal": 40,
        "payload": 3.8
      },
      "downside": {
        "crit": -3
      },
      "effect": {
        "when": "custom",
        "do": "rule-amp",
        "value": 35
      },
      "sources": [
        {
          "kind": "native",
          "tag": "rules"
        }
      ],
      "flavour": "Every rule you carry, enforced harder.",
      "secondary": {
        "crit": 6,
        "reduction": 1
      },
      "why": "Lean on your blue and yellow rules."
    },
    {
      "id": "quiet-wire",
      "name": "Quiet Wire",
      "base": "onion-circuit",
      "level": 20,
      "primary": {
        "signal": 95,
        "reduction": 3
      },
      "secondary": {
        "stealth": 6
      },
      "effect": {
        "when": "custom",
        "do": "quiet-trip"
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ransomware"
        }
      ],
      "flavour": "Cut the red one. Nobody hears it go.",
      "why": "Break Tripwires without the alarm."
    },
    {
      "id": "static-discharge",
      "name": "Static Discharge",
      "base": "zero-click",
      "level": 21,
      "primary": {
        "damage": [
          23,
          30
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-loud",
        "do": "crit%",
        "value": 35
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ransomware"
        }
      ],
      "flavour": "The louder it gets, the easier it arcs.",
      "secondary": {
        "crit": 7,
        "critDamage": 12
      },
      "why": "Crit parts that have gone loud."
    },
    {
      "id": "hush-money",
      "name": "Hush Money",
      "base": "implant",
      "level": 22,
      "primary": {
        "damage": 6,
        "signal": 32
      },
      "effect": {
        "when": "custom",
        "do": "cast-short",
        "value": 2
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Paid to finish early and say nothing.",
      "secondary": {
        "clock": 5,
        "crit": 7
      },
      "why": "Cut a compiled cast short."
    },
    {
      "id": "brood-tap",
      "name": "Brood Tap",
      "base": "loader",
      "level": 23,
      "primary": {
        "damage": 11,
        "signal": 48,
        "payload": 5
      },
      "effect": {
        "when": "break",
        "if": "target-fragment",
        "do": "heal",
        "value": 5,
        "text": "Heals you for 5 when you break a fragment."
      },
      "sources": [
        {
          "kind": "native",
          "tag": "worm"
        }
      ],
      "flavour": "Every little one carries a little of what you lost.",
      "secondary": {
        "crit": 7,
        "reduction": 2
      },
      "why": "Heal by breaking fragments."
    },
    {
      "id": "keyjam",
      "name": "Keyjam",
      "base": "zero-click",
      "level": 24,
      "primary": {
        "damage": [
          26,
          33
        ]
      },
      "secondary": {
        "accuracy": 3
      },
      "effect": {
        "when": "hit",
        "if": "target-locked",
        "do": "damage%",
        "value": 40
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ransomware"
        }
      ],
      "flavour": "Jam the key in and twist until something gives.",
      "why": "Hit parts behind a lock or a ward."
    },
    {
      "id": "metronome",
      "name": "Metronome",
      "base": "ghost-shell",
      "level": 26,
      "primary": {
        "signal": 73,
        "regen": 16
      },
      "secondary": {
        "sync": 5
      },
      "effect": {
        "when": "hit",
        "if": "synced",
        "do": "crit%",
        "value": 30
      },
      "sources": [
        {
          "kind": "native",
          "tag": "sync"
        }
      ],
      "flavour": "Tick. Tick. Now.",
      "why": "Crit inside Sync Windows."
    },
    {
      "id": "hold-music",
      "name": "Hold Music",
      "base": "mixnet",
      "level": 28,
      "primary": {
        "signal": 152,
        "reduction": 4
      },
      "secondary": {
        "evasion": 6
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "stat-x2",
        "stat": "evasion"
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Your call is important to us.",
      "why": "Dodge while a tell winds up."
    },
    {
      "id": "kill-chain",
      "name": "Kill Chain",
      "base": "implant",
      "level": 30,
      "primary": {
        "damage": 9,
        "signal": 47
      },
      "effect": {
        "when": "break",
        "do": "break-open",
        "value": 1
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Recon, weaponize, deliver. Then the next one.",
      "secondary": {
        "crit": 8,
        "reduction": 2
      },
      "why": "Break a part to open the next one."
    },
    {
      "id": "preempt",
      "name": "Preempt",
      "base": "polymorphic-engine",
      "level": 32,
      "primary": {
        "damage": 17,
        "signal": 73,
        "payload": 7.8
      },
      "effect": {
        "when": "hit",
        "if": "target-telling",
        "do": "crit%",
        "value": 40
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "The scheduler hands you its turn.",
      "secondary": {
        "crit": 9,
        "critDamage": 17
      },
      "why": "Crit parts winding up a tell."
    },
    {
      "id": "brute-force",
      "name": "Brute Force",
      "base": "wormable",
      "level": 33,
      "primary": {
        "damage": [
          41,
          51
        ]
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "hit",
        "if": "target-wearing",
        "do": "damage%",
        "value": 25
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ransomware"
        }
      ],
      "flavour": "Every key, in order, as fast as the lock will listen.",
      "why": "Hit parts that still wear ◆."
    },
    {
      "id": "takedown-notice",
      "name": "Takedown Notice",
      "base": "bootkit",
      "level": 34,
      "primary": {
        "damage": 11.8,
        "signal": 59
      },
      "effect": {
        "when": "break",
        "if": "target-fragment",
        "do": "refund",
        "value": 1,
        "text": "Reduces all your cooldowns by 1 cycle when you break a fragment."
      },
      "sources": [
        {
          "kind": "native",
          "tag": "worm"
        }
      ],
      "flavour": "Served to every node at once.",
      "secondary": {
        "clock": 6,
        "crit": 9
      },
      "why": "Break fragments to bring skills back sooner."
    },
    {
      "id": "sandman",
      "name": "Sandman",
      "base": "ring-zero-shell",
      "level": 36,
      "primary": {
        "signal": 113,
        "regen": 24.3
      },
      "downside": {
        "regen": -10
      },
      "effect": {
        "when": "custom",
        "do": "no-after"
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "It lands, and you sleep straight through it.",
      "secondary": {
        "reduction": 2,
        "evasion": 6
      },
      "why": "Shrug off what a landed tell leaves behind."
    },
    {
      "id": "rubber-hose",
      "name": "Rubber Hose",
      "base": "sandbox-escape",
      "level": 38,
      "primary": {
        "damage": [
          55,
          68
        ]
      },
      "downside": {
        "crit": -3
      },
      "effect": {
        "when": "hit",
        "do": "damage+",
        "value": 8,
        "scale": "reads",
        "cap": 40
      },
      "sources": [
        {
          "kind": "native",
          "tag": "tells"
        }
      ],
      "flavour": "Every secret it gave up makes the next one cheaper.",
      "secondary": {
        "crit": 10,
        "critDamage": 19
      },
      "why": "Answer every tell in a long fight."
    },
    {
      "id": "mirror-maze",
      "name": "Mirror Maze",
      "base": "domain-front",
      "level": 40,
      "primary": {
        "signal": 256,
        "reduction": 7
      },
      "effect": {
        "when": "custom",
        "do": "decoy-pass",
        "value": 50
      },
      "sources": [
        {
          "kind": "native",
          "tag": "ghostroot"
        }
      ],
      "flavour": "Every mirror in here faces your way.",
      "secondary": {
        "evasion": 7,
        "regen": 8
      },
      "why": "Hit through a Decoy's bend."
    },
    {
      "id": "kestrel-badge",
      "name": "Kestrel Badge",
      "set": "kestrel",
      "base": "socks-tunnel",
      "level": 7,
      "primary": {
        "signal": 46,
        "reduction": 1
      },
      "effect": {
        "when": "answer",
        "do": "shield",
        "value": 10,
        "text": "Answering a tell shields you for 10"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "guard",
          "id": "bouncer",
          "layer": 2
        }
      ],
      "flavour": "Door clearance. The Keyring waves it through."
    },
    {
      "id": "kestrel-token",
      "name": "Kestrel Token",
      "set": "kestrel",
      "base": "cron-job",
      "level": 7,
      "primary": {
        "damage": 4,
        "signal": 16
      },
      "effect": {
        "when": "hit",
        "if": "target-signature",
        "do": "damage%",
        "value": 10,
        "text": "+10% damage on the signature part"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "guard",
          "id": "tracer",
          "layer": 2
        }
      ],
      "flavour": "A one-time code that never quite expired."
    },
    {
      "id": "kestrel-lanyard",
      "name": "Kestrel Lanyard",
      "set": "kestrel",
      "base": "tty-upgrade",
      "level": 7,
      "primary": {
        "signal": 18,
        "regen": 4
      },
      "effect": {
        "when": "hit",
        "if": "target-bare",
        "do": "crit%",
        "value": 10,
        "text": "+10% crit on a part with no ◆"
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "guard",
          "id": "sentinel",
          "layer": 2
        }
      ],
      "flavour": "The photo is of nobody. The Sentinel never looks."
    },
    {
      "id": "seawall",
      "name": "Seawall",
      "base": "domain-front",
      "level": 39,
      "lean": "bastion",
      "primary": {
        "signal": 271,
        "reduction": 8
      },
      "secondary": {
        "reduction": 4,
        "regen": 12
      },
      "effect": {
        "when": "struck",
        "if": "blocked",
        "do": "stack",
        "stat": "reduction",
        "value": 1,
        "cap": 5,
        "text": "Adds 1 Block for the rest of the fight each time your Block reduces a hit, up to 5."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "BIT BUCKET"
        }
      ],
      "flavour": "Every wave that breaks on it leaves it a little higher.",
      "why": "Stack Block as hits meet it, as a Bastion."
    },
    {
      "id": "undertow",
      "name": "Undertow",
      "base": "sandbox-escape",
      "level": 39,
      "primary": {
        "damage": [
          60,
          76
        ]
      },
      "secondary": {
        "crit": 8,
        "accuracy": 8
      },
      "effect": {
        "when": "hit",
        "if": "target-attacked",
        "do": "damage%",
        "value": 10
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "It pulls hardest just after the wave goes out.",
      "why": "Hit back at the part that just attacked."
    },
    {
      "id": "drain-plug",
      "name": "Drain Plug",
      "base": "ring-zero-shell",
      "level": 39,
      "lean": "bastion",
      "primary": {
        "signal": 133,
        "regen": 29,
        "restore": 57
      },
      "secondary": {
        "signal": 48,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "over": 20,
        "do": "halve",
        "limit": "fight",
        "text": "Halves the first attack on you that would take more than 20% of your max health. Works once per fight."
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "Pull it and the worst of it goes down the drain.",
      "why": "Halve the first big hit, as a Bastion."
    },
    {
      "id": "backwash",
      "name": "Backwash",
      "base": "living-off-the-land",
      "level": 40,
      "lean": "operator",
      "primary": {
        "damage": 26,
        "signal": 112,
        "payload": 13
      },
      "secondary": {
        "payload": 6,
        "clock": 8
      },
      "effect": {
        "when": "expire",
        "do": "helper-cd",
        "value": 1
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "Sinkhole Residents"
        }
      ],
      "flavour": "What flows out comes back in.",
      "why": "Keep helpers coming, as an Operator."
    },
    {
      "id": "siltstone",
      "name": "Siltstone",
      "base": "bootkit",
      "level": 40,
      "primary": {
        "damage": 16,
        "signal": 76
      },
      "secondary": {
        "signal": 40,
        "regen": 8
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 2,
        "scale": "chits"
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "Layer on layer, pressed hard.",
      "why": "Turn your ◆ into Block."
    },
    {
      "id": "low-tide",
      "name": "Low Tide",
      "base": "domain-front",
      "level": 40,
      "lean": "infiltrator",
      "primary": {
        "signal": 282,
        "reduction": 8
      },
      "secondary": {
        "evasion": 8,
        "stealth": 16
      },
      "effect": {
        "when": "always",
        "do": "stat-x2",
        "stat": "stealth"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 7
        }
      ],
      "flavour": "Everything it hid is showing now.",
      "why": "Build Stealth, as an Infiltrator."
    },
    {
      "id": "brine",
      "name": "Brine",
      "base": "living-off-the-land",
      "level": 40,
      "primary": {
        "damage": 26,
        "signal": 112,
        "payload": 13
      },
      "secondary": {
        "damage": 8,
        "crit": 8
      },
      "effect": {
        "when": "hit",
        "if": "target-armored",
        "do": "burn%",
        "value": 15
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Salt works on whatever is still whole.",
      "why": "Burn armored parts."
    },
    {
      "id": "sump-pump",
      "name": "Sump Pump",
      "base": "ring-zero-shell",
      "level": 41,
      "lean": "bastion",
      "primary": {
        "signal": 144,
        "regen": 30,
        "restore": 62
      },
      "secondary": {
        "regen": 16,
        "restore": 20
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "heal%",
        "value": 10
      },
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "It only runs when the water is rising.",
      "why": "Heal more while you're below half, as a Bastion."
    },
    {
      "id": "floodgate",
      "name": "Floodgate",
      "base": "sandbox-escape",
      "level": 41,
      "lean": "breaker",
      "primary": {
        "damage": [
          66,
          83
        ]
      },
      "secondary": {
        "crit": 8,
        "critDamage": 24
      },
      "effect": {
        "when": "break",
        "do": "buff",
        "stat": "crit",
        "value": 10,
        "cycles": 3,
        "stacks": 2
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "GOLDEN PARACHUTE"
        }
      ],
      "flavour": "Open one and the rest follow.",
      "why": "Break parts to crit, as a Breaker."
    },
    {
      "id": "brackish",
      "name": "Brackish",
      "base": "living-off-the-land",
      "level": 41,
      "lean": "infiltrator",
      "primary": {
        "damage": 28,
        "signal": 117,
        "payload": 13
      },
      "secondary": {
        "payload": 8,
        "crit": 8
      },
      "effect": {
        "when": "hit",
        "if": "target-below-half",
        "do": "burn%",
        "value": 10
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 7
        }
      ],
      "flavour": "Half salt, half fresh, all of it corrosive.",
      "why": "Burn parts below half, as an Infiltrator."
    },
    {
      "id": "mooring",
      "name": "Mooring",
      "base": "bootkit",
      "level": 41,
      "primary": {
        "damage": 16,
        "signal": 79
      },
      "secondary": {
        "signal": 48,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "do": "hit-cap",
        "value": 35
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Whatever the current does, it holds.",
      "why": "Never lose more than a third to one hit."
    },
    {
      "id": "depth-gauge",
      "name": "Depth Gauge",
      "base": "ring-zero-shell",
      "level": 41,
      "primary": {
        "signal": 144,
        "regen": 30,
        "restore": 62
      },
      "secondary": {
        "restore": 16,
        "evasion": 6
      },
      "effect": {
        "when": "always",
        "if": "late",
        "do": "stat+",
        "stat": "regen",
        "value": 4
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 7
        }
      ],
      "flavour": "The needle only moves one way down here.",
      "why": "Regen through long fights."
    },
    {
      "id": "riptide",
      "name": "Riptide",
      "base": "covert-channel",
      "level": 42,
      "lean": "operator",
      "primary": {
        "signal": 300,
        "reduction": 8
      },
      "secondary": {
        "payload": 8,
        "clock": 8
      },
      "effect": {
        "when": "hit",
        "if": "target-jammed",
        "do": "helper%",
        "value": 15
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "Sinkhole Residents"
        }
      ],
      "flavour": "It drags anything that stops moving.",
      "why": "Jam a part, then send helpers, as an Operator."
    },
    {
      "id": "pressure-hull",
      "name": "Pressure Hull",
      "base": "firmware-shell",
      "level": 42,
      "lean": "bastion",
      "primary": {
        "signal": 150,
        "regen": 32,
        "restore": 65
      },
      "secondary": {
        "reduction": 4,
        "restore": 20
      },
      "effect": {
        "when": "always",
        "if": "shielded",
        "do": "stat%",
        "stat": "reduction",
        "value": 25
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "Built for the weight of everything above it.",
      "why": "Block more behind a shield, as a Bastion."
    },
    {
      "id": "ballast",
      "name": "Ballast",
      "base": "firmware-rootkit",
      "level": 42,
      "lean": "breaker",
      "primary": {
        "damage": 17,
        "signal": 83
      },
      "secondary": {
        "damage": 10,
        "crit": 8
      },
      "effect": {
        "when": "always",
        "if": "momentum-full",
        "do": "stat+",
        "stat": "crit",
        "value": 10
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "Heavy enough to keep you steady at speed.",
      "why": "Crit at full Momentum, as a Breaker."
    },
    {
      "id": "deepwater",
      "name": "Deepwater",
      "base": "hypervisor-escape",
      "level": 42,
      "primary": {
        "damage": [
          69,
          86
        ]
      },
      "secondary": {
        "crit": 10,
        "critDamage": 20
      },
      "effect": {
        "when": "hit",
        "if": "target-armored",
        "do": "crit-damage%",
        "value": 10
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Pressure finds every seam in the armor.",
      "why": "Crit armored parts harder."
    },
    {
      "id": "silt-map",
      "name": "Silt Map",
      "base": "metamorphic-engine",
      "level": 42,
      "primary": {
        "damage": 28,
        "signal": 118,
        "payload": 14
      },
      "secondary": {
        "scavenge": 16,
        "signal": 40
      },
      "effect": {
        "when": "custom",
        "do": "explore-xp%",
        "value": 10
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 7
        }
      ],
      "flavour": "Every channel sounded and marked.",
      "why": "Level by mapping servers."
    },
    {
      "id": "bilge",
      "name": "Bilge",
      "base": "covert-channel",
      "level": 43,
      "lean": "infiltrator",
      "primary": {
        "signal": 311,
        "reduction": 8
      },
      "secondary": {
        "payload": 8,
        "evasion": 8
      },
      "effect": {
        "when": "custom",
        "do": "burn-sap",
        "value": 3,
        "cap": 9
      },
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "What collects at the bottom eats through slowly.",
      "why": "Burn parts to weaken their attacks, as an Infiltrator."
    },
    {
      "id": "anchor-chain",
      "name": "Anchor Chain",
      "base": "firmware-rootkit",
      "level": 43,
      "lean": "bastion",
      "primary": {
        "damage": 17,
        "signal": 87
      },
      "secondary": {
        "signal": 60,
        "reduction": 2
      },
      "effect": {
        "when": "struck",
        "do": "next-boost",
        "value": 10
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "SUMP"
        }
      ],
      "flavour": "Every pull on it sets it deeper.",
      "why": "Heal or shield bigger after each hit, as a Bastion."
    },
    {
      "id": "wake",
      "name": "Wake",
      "base": "hypervisor-escape",
      "level": 43,
      "primary": {
        "damage": [
          71,
          90
        ]
      },
      "secondary": {
        "crit": 8,
        "accuracy": 8
      },
      "effect": {
        "when": "hit",
        "do": "crit-damage%",
        "value": 5,
        "scale": "crew",
        "cap": 15
      },
      "sources": [
        {
          "kind": "raid"
        }
      ],
      "flavour": "Every hull behind you makes it bigger.",
      "why": "Crit harder in a crew."
    },
    {
      "id": "ebb",
      "name": "Ebb",
      "base": "metamorphic-engine",
      "level": 43,
      "lean": "operator",
      "primary": {
        "damage": 30,
        "signal": 122,
        "payload": 14
      },
      "secondary": {
        "payload": 8,
        "signal": 40
      },
      "effect": {
        "when": "helper",
        "do": "helper-long",
        "value": 3,
        "limit": "fight",
        "text": "Makes your first helper each fight last 2 cycles longer."
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 7
        }
      ],
      "flavour": "It goes out slowly, and it takes its time.",
      "why": "Open each fight with a longer helper, as an Operator."
    },
    {
      "id": "flotsam",
      "name": "Flotsam",
      "base": "firmware-shell",
      "level": 43,
      "primary": {
        "signal": 156,
        "regen": 34,
        "restore": 67
      },
      "secondary": {
        "restore": 20,
        "evasion": 6
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 2,
        "scale": "broken",
        "cap": 8
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Everything washes up somewhere.",
      "why": "Regen more with every part you break."
    },
    {
      "id": "outfall",
      "name": "Outfall",
      "base": "hypervisor-escape",
      "level": 43,
      "primary": {
        "damage": [
          71,
          90
        ]
      },
      "secondary": {
        "crit": 8,
        "damage": 8
      },
      "effect": {
        "when": "hit",
        "if": "first-use",
        "do": "damage%",
        "value": 10,
        "text": "Increases the damage of each skill's first use in a fight by 10%."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "PAY RUN"
        }
      ],
      "flavour": "The first rush out is the strongest.",
      "why": "Use every skill once each fight."
    },
    {
      "id": "pumphouse",
      "name": "Pumphouse",
      "base": "covert-channel",
      "level": 44,
      "lean": "breaker",
      "primary": {
        "signal": 324,
        "reduction": 9
      },
      "secondary": {
        "crit": 8,
        "critDamage": 20
      },
      "effect": {
        "when": "custom",
        "do": "spend%",
        "value": 8
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "BIT BUCKET"
        }
      ],
      "flavour": "It runs on what you have built up.",
      "why": "Spend Momentum on big skills, as a Breaker."
    },
    {
      "id": "sounding-line",
      "name": "Sounding Line",
      "base": "firmware-rootkit",
      "level": 44,
      "lean": "infiltrator",
      "primary": {
        "damage": 18,
        "signal": 90
      },
      "secondary": {
        "crit": 8,
        "stealth": 16
      },
      "effect": [
        {
          "when": "custom",
          "do": "unveil",
          "value": 1
        },
        {
          "when": "hit",
          "if": "target-telling",
          "do": "crit-damage%",
          "value": 15
        }
      ],
      "sources": [
        {
          "kind": "thread",
          "floor": 7
        }
      ],
      "flavour": "Drop it, count the knots, and know what is coming.",
      "why": "Read Veiled parts and crit their tells, as an Infiltrator."
    },
    {
      "id": "cofferdam",
      "name": "Cofferdam",
      "base": "firmware-shell",
      "level": 44,
      "lean": "bastion",
      "primary": {
        "signal": 162,
        "regen": 35,
        "restore": 70
      },
      "secondary": {
        "reduction": 4,
        "regen": 16
      },
      "effect": {
        "when": "always",
        "if": "shielded",
        "do": "taken%",
        "value": 5
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "It keeps the water out while the work goes on.",
      "why": "Take less behind a shield, as a Bastion."
    },
    {
      "id": "siphon-tube",
      "name": "Siphon Tube",
      "base": "metamorphic-engine",
      "level": 44,
      "primary": {
        "damage": 30,
        "signal": 127,
        "payload": 16
      },
      "secondary": {
        "leech": 4,
        "signal": 40
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "stat%",
        "stat": "leech",
        "value": 50
      },
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "Start the flow and it keeps itself going.",
      "why": "Leech your way back from below half."
    },
    {
      "id": "spillway",
      "name": "Spillway",
      "base": "hypervisor-escape",
      "level": 44,
      "lean": "breaker",
      "primary": {
        "damage": [
          75,
          93
        ]
      },
      "secondary": {
        "crit": 8,
        "critDamage": 24
      },
      "effect": {
        "when": "hit",
        "if": "target-below-half",
        "do": "crit-damage%",
        "value": 30
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "GOLDEN PARACHUTE"
        }
      ],
      "flavour": "When it overflows, it goes somewhere.",
      "why": "Crit parts below half, as a Breaker."
    },
    {
      "id": "turbidity",
      "name": "Turbidity",
      "base": "covert-channel",
      "level": 44,
      "lean": "infiltrator",
      "primary": {
        "signal": 324,
        "reduction": 9
      },
      "secondary": {
        "crit": 8,
        "evasion": 8
      },
      "effect": {
        "when": "crit",
        "do": "buff",
        "stat": "stealth",
        "value": 5,
        "cycles": 2,
        "text": "Adds 5% Stealth for 2 cycles when you land a critical strike. In that time, each attack on you has that chance to come 1 cycle later."
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Stir it up and nothing sees through.",
      "why": "Crit to make attacks come late, as an Infiltrator."
    },
    {
      "id": "weir",
      "name": "Weir",
      "base": "firmware-rootkit",
      "level": 44,
      "lean": "operator",
      "primary": {
        "damage": 18,
        "signal": 90
      },
      "secondary": {
        "payload": 8,
        "signal": 40
      },
      "effect": {
        "when": "struck",
        "if": "helper-out",
        "do": "helper-soak",
        "limit": "fight",
        "text": "Turns the first attack on you while you have a helper out onto that helper, which expires. Works once per fight."
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "It holds the flow back, once.",
      "why": "Let a helper take the first hit, as an Operator."
    },
    {
      "id": "post-code",
      "name": "POST Code",
      "base": "hypervisor-escape",
      "level": 45,
      "primary": {
        "damage": [
          85,
          107
        ]
      },
      "secondary": {
        "crit": 12,
        "critDamage": 24
      },
      "effect": {
        "when": "start",
        "do": "first-skill-crit"
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 8
        }
      ],
      "flavour": "Every check passed. Go.",
      "why": "Open each fight with a crit storm."
    },
    {
      "id": "bootstrap",
      "name": "Bootstrap",
      "base": "metamorphic-engine",
      "level": 45,
      "primary": {
        "damage": 35,
        "signal": 145,
        "payload": 18
      },
      "secondary": {
        "clock": 8,
        "damage": 10
      },
      "effect": {
        "when": "hit",
        "if": "first-use",
        "do": "crit%",
        "value": 25
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "flavour": "It pulls itself up before anything else loads.",
      "why": "Crit with each skill's first use."
    },
    {
      "id": "bedframe",
      "name": "Bedframe",
      "base": "firmware-shell",
      "level": 45,
      "lean": "bastion",
      "primary": {
        "signal": 185,
        "regen": 40,
        "restore": 80
      },
      "secondary": {
        "reduction": 4,
        "regen": 16
      },
      "effect": [
        {
          "when": "always",
          "do": "max-signal%",
          "value": 6
        },
        {
          "when": "struck",
          "if": "charged",
          "do": "stack",
          "stat": "reduction",
          "value": 2,
          "cap": 6,
          "text": "Each tell that lands on you adds 2 Block for the rest of the fight, up to 6."
        }
      ],
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Everything else rests on it.",
      "why": "Harden against tells that land, as a Bastion."
    },
    {
      "id": "init-vector",
      "name": "Init Vector",
      "base": "firmware-rootkit",
      "level": 45,
      "primary": {
        "damage": 20,
        "signal": 102
      },
      "secondary": {
        "damage": 12,
        "crit": 8
      },
      "effect": {
        "when": "hit",
        "do": "crit%",
        "value": 4,
        "scale": "cycles",
        "cap": 20,
        "text": "Increases your critical strike chance by 4% for each cycle the fight has lasted, up to 20%."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "INIT"
        }
      ],
      "flavour": "The same seed, the same start, every time.",
      "why": "Crit more as a fight runs long."
    },
    {
      "id": "bitrot-ward",
      "name": "Bitrot Ward",
      "base": "covert-channel",
      "level": 45,
      "lean": "bastion",
      "primary": {
        "signal": 334,
        "reduction": 9
      },
      "secondary": {
        "reduction": 4,
        "regen": 16
      },
      "effect": {
        "when": "break",
        "if": "one-left",
        "do": "chit-fade",
        "value": 2,
        "limit": "fight",
        "text": "When a break leaves only one part, you gain a ◆ for 2 cycles. Works once per fight."
      },
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "Old bits that refuse to flip.",
      "why": "Take a ◆ against the last part, as a Bastion."
    },
    {
      "id": "firmware",
      "name": "Firmware",
      "base": "firmware-rootkit",
      "level": 46,
      "primary": {
        "damage": 21,
        "signal": 107
      },
      "secondary": {
        "signal": 40,
        "regen": 8
      },
      "effect": [
        {
          "when": "always",
          "do": "max-signal%",
          "value": 4
        },
        {
          "when": "break",
          "do": "buff",
          "stat": "clock",
          "value": 8,
          "cycles": 3,
          "stacks": 2
        }
      ],
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "flavour": "Under the operating system, over the metal.",
      "why": "Break parts to speed up."
    },
    {
      "id": "read-only",
      "name": "Read-Only",
      "base": "firmware-shell",
      "level": 46,
      "lean": "bastion",
      "primary": {
        "signal": 192,
        "regen": 42,
        "restore": 83
      },
      "secondary": {
        "reduction": 6,
        "restore": 24
      },
      "effect": {
        "when": "struck",
        "if": "to-below-half",
        "do": "taken%",
        "value": 40,
        "limit": "fight",
        "text": "Reduces the damage of the first attack that would take you below half health by 40%. Works once per fight."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ],
      "flavour": "Nothing gets written here.",
      "why": "Blunt the hit that drops you below half."
    },
    {
      "id": "watchdog-timer",
      "name": "Watchdog Timer",
      "base": "metamorphic-engine",
      "level": 46,
      "lean": "operator",
      "primary": {
        "damage": 36,
        "signal": 151,
        "payload": 18
      },
      "secondary": {
        "payload": 10,
        "clock": 8
      },
      "effect": {
        "when": "cycle",
        "do": "free-helper",
        "value": 6,
        "cycles": 2
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 8
        }
      ],
      "flavour": "If nothing answers, it sends something.",
      "why": "Keep a free helper coming, as an Operator."
    },
    {
      "id": "fuse-map",
      "name": "Fuse Map",
      "base": "hypervisor-escape",
      "level": 46,
      "lean": "breaker",
      "primary": {
        "damage": [
          88,
          110
        ]
      },
      "secondary": {
        "crit": 10,
        "critDamage": 28
      },
      "effect": [
        {
          "when": "break",
          "do": "momentum",
          "value": 1
        },
        {
          "when": "hit",
          "if": "momentum-full",
          "do": "crit-damage%",
          "value": 15
        }
      ],
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "Bedrock bosses"
        }
      ],
      "flavour": "Every fuse on the board, and which one to pull.",
      "why": "Build Momentum fast, as a Breaker."
    },
    {
      "id": "burn-in",
      "name": "Burn-In",
      "base": "covert-channel",
      "level": 46,
      "lean": "infiltrator",
      "primary": {
        "signal": 385,
        "reduction": 11
      },
      "secondary": {
        "payload": 10,
        "crit": 8
      },
      "effect": {
        "when": "custom",
        "do": "burn-now"
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 8
        }
      ],
      "flavour": "Run it hot from the first second.",
      "why": "Make burns tick at once, as an Infiltrator."
    },
    {
      "id": "bit-flip",
      "name": "Bit Flip",
      "base": "hypervisor-escape",
      "level": 47,
      "lean": "infiltrator",
      "primary": {
        "damage": [
          92,
          115
        ]
      },
      "secondary": {
        "crit": 12,
        "critDamage": 24
      },
      "effect": {
        "when": "crit",
        "do": "crit-double",
        "value": 4
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 8
        }
      ],
      "flavour": "One bit, and everything changes.",
      "why": "Crit often, as an Infiltrator."
    },
    {
      "id": "bus-fault",
      "name": "Bus Fault",
      "base": "firmware-rootkit",
      "level": 47,
      "lean": "operator",
      "primary": {
        "damage": 22,
        "signal": 110
      },
      "secondary": {
        "payload": 10,
        "signal": 48
      },
      "effect": {
        "when": "custom",
        "do": "jam-delay",
        "value": 1
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Hold the line and nothing else can talk.",
      "why": "Jam parts to delay them too, as an Operator."
    },
    {
      "id": "brownout",
      "name": "Brownout",
      "base": "firmware-shell",
      "level": 47,
      "primary": {
        "signal": 200,
        "regen": 43,
        "restore": 86
      },
      "secondary": {
        "regen": 20,
        "reduction": 4
      },
      "effect": {
        "when": "always",
        "if": "below-25",
        "do": "taken%",
        "value": 15
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 8
        }
      ],
      "flavour": "Low power, still running.",
      "why": "Survive below 25%."
    },
    {
      "id": "golden-image",
      "name": "Golden Image",
      "base": "metamorphic-engine",
      "level": 47,
      "primary": {
        "damage": 37,
        "signal": 157,
        "payload": 19
      },
      "secondary": {
        "signal": 48,
        "payload": 8
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "scavenge",
          "value": 10
        },
        {
          "when": "custom",
          "do": "cache%",
          "value": 10
        }
      ],
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "flavour": "The clean copy everything is restored from.",
      "why": "Farm credits from caches."
    },
    {
      "id": "bedrock-seal",
      "name": "Bedrock Seal",
      "base": "covert-channel",
      "level": 47,
      "lean": "bastion",
      "primary": {
        "signal": 400,
        "reduction": 11
      },
      "secondary": {
        "reduction": 4,
        "regen": 20
      },
      "effect": {
        "when": "custom",
        "do": "shield-absorb",
        "value": 15
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "INIT"
        }
      ],
      "flavour": "Sealed at the factory. Still sealed.",
      "why": "Make your shields hold more, as a Bastion."
    },
    {
      "id": "microcode",
      "name": "Microcode",
      "base": "firmware-rootkit",
      "level": 48,
      "primary": {
        "damage": 23,
        "signal": 115
      },
      "secondary": {
        "damage": 12,
        "crit": 8
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "clock",
          "value": 6
        },
        {
          "when": "custom",
          "do": "shortest-cd",
          "value": 1
        }
      ],
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "The instructions under the instructions.",
      "why": "Speed up your shortest cooldown."
    },
    {
      "id": "last-known-good",
      "name": "Last Known Good",
      "base": "metamorphic-engine",
      "level": 48,
      "primary": {
        "damage": 39,
        "signal": 162,
        "payload": 19
      },
      "secondary": {
        "signal": 60,
        "regen": 16
      },
      "effect": {
        "when": "struck",
        "if": "below-20",
        "do": "rewind",
        "value": 3,
        "cap": 30,
        "limit": "fight",
        "text": "Resets your Integrity to what it was 3 cycles earlier when you fall below 20% health, healing up to 30% of your max health. Works once per fight."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "Bedrock bosses"
        }
      ],
      "flavour": "Boot from the last version that worked.",
      "why": "Rewind one disaster a fight."
    },
    {
      "id": "cold-iron",
      "name": "Cold Iron",
      "base": "firmware-shell",
      "level": 48,
      "lean": "bastion",
      "primary": {
        "signal": 207,
        "regen": 45,
        "restore": 90
      },
      "secondary": {
        "regen": 20,
        "restore": 24
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "reduction",
          "value": 2
        },
        {
          "when": "custom",
          "do": "block-dot"
        }
      ],
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Nothing that seeps gets past it.",
      "why": "Block burns and encryption, as a Bastion."
    },
    {
      "id": "wire-wrap",
      "name": "Wire Wrap",
      "base": "hypervisor-escape",
      "level": 48,
      "lean": "breaker",
      "primary": {
        "damage": [
          96,
          119
        ]
      },
      "secondary": {
        "crit": 10,
        "critDamage": 28
      },
      "effect": {
        "when": "custom",
        "do": "momentum-cleave",
        "value": 40
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ],
      "flavour": "Every pin tied to every other pin.",
      "why": "Fill Momentum to hit every part, as a Breaker."
    },
    {
      "id": "dead-reckoning",
      "name": "Dead Reckoning",
      "base": "covert-channel",
      "level": 48,
      "lean": "infiltrator",
      "primary": {
        "signal": 415,
        "reduction": 11
      },
      "secondary": {
        "crit": 10,
        "stealth": 20
      },
      "effect": {
        "when": "custom",
        "do": "first-pierce"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 8
        }
      ],
      "flavour": "No map, no stars, still on target.",
      "why": "Hit each part through its ◆, as an Infiltrator."
    },
    {
      "id": "ground-plane",
      "name": "Ground Plane",
      "base": "firmware-rootkit",
      "level": 49,
      "primary": {
        "damage": 23,
        "signal": 119
      },
      "secondary": {
        "signal": 60,
        "reduction": 4
      },
      "effect": {
        "when": "struck",
        "do": "stack",
        "stat": "crit",
        "value": 2,
        "cap": 10,
        "text": "Each attack that lands on you adds 2% crit for the rest of the fight, up to 10%."
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 8
        }
      ],
      "flavour": "Everything drains to it, and nothing spikes.",
      "why": "Turn hits on you into crits."
    },
    {
      "id": "clock-tree",
      "name": "Clock Tree",
      "base": "metamorphic-engine",
      "level": 49,
      "primary": {
        "damage": 40,
        "signal": 169,
        "payload": 21
      },
      "secondary": {
        "clock": 8,
        "damage": 12
      },
      "effect": {
        "when": "start",
        "do": "clock-start",
        "value": 50,
        "text": "Starts your Clock Speed meter 50% full each fight."
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 8
        }
      ],
      "flavour": "One edge, sent everywhere at once.",
      "why": "Start every fight with Clock Speed half full."
    },
    {
      "id": "quarry",
      "name": "Quarry",
      "base": "hypervisor-escape",
      "level": 49,
      "primary": {
        "damage": [
          99,
          124
        ]
      },
      "secondary": {
        "crit": 10,
        "damage": 16
      },
      "effect": {
        "when": "hit",
        "if": "target-last",
        "do": "damage%",
        "value": 15
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "Bedrock bosses"
        }
      ],
      "flavour": "Dig until there is nothing left.",
      "why": "Finish the last part."
    },
    {
      "id": "strata",
      "name": "Strata",
      "base": "firmware-shell",
      "level": 49,
      "lean": "bastion",
      "primary": {
        "signal": 215,
        "regen": 46,
        "restore": 93
      },
      "secondary": {
        "reduction": 6,
        "regen": 20
      },
      "effect": {
        "when": "always",
        "do": "taken%",
        "value": 2,
        "scale": "missing",
        "cap": 10
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Pressed flat by everything above it.",
      "why": "Harden as you drop, as a Bastion."
    },
    {
      "id": "load-order",
      "name": "Load Order",
      "base": "metamorphic-engine",
      "level": 49,
      "lean": "operator",
      "primary": {
        "damage": 40,
        "signal": 169,
        "payload": 21
      },
      "secondary": {
        "payload": 12,
        "clock": 8
      },
      "effect": {
        "when": "helper",
        "do": "helper-now"
      },
      "sources": [
        {
          "kind": "strain"
        }
      ],
      "flavour": "First in line, every time.",
      "why": "Make helpers hit as they arrive, as an Operator."
    },
    {
      "id": "undervolt",
      "name": "Undervolt",
      "base": "covert-channel",
      "level": 49,
      "lean": "breaker",
      "primary": {
        "signal": 430,
        "reduction": 12
      },
      "secondary": {
        "crit": 10,
        "critDamage": 28
      },
      "effect": {
        "when": "custom",
        "do": "momentum-safe"
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 8
        }
      ],
      "flavour": "Less power, same speed, no heat.",
      "why": "Hold Momentum safely, as a Breaker."
    },
    {
      "id": "keystone",
      "name": "Keystone",
      "base": "firmware-rootkit",
      "level": 50,
      "primary": {
        "damage": 25,
        "signal": 123
      },
      "secondary": {
        "damage": 12,
        "signal": 48
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 3,
        "scale": "sets"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "INIT"
        }
      ],
      "flavour": "Pull it and the arch comes down.",
      "why": "Wear several sets at once."
    },
    {
      "id": "signal-floor",
      "name": "Signal Floor",
      "base": "covert-channel",
      "level": 50,
      "primary": {
        "signal": 446,
        "reduction": 12
      },
      "secondary": {
        "regen": 20,
        "reduction": 4
      },
      "effect": {
        "when": "always",
        "if": "below-25",
        "do": "stat+",
        "stat": "evasion",
        "value": 15
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "flash ranks"
        }
      ],
      "flavour": "It never drops under this.",
      "why": "Dodge while you're below 25%."
    },
    {
      "id": "warm-reset",
      "name": "Warm Reset",
      "base": "firmware-shell",
      "level": 50,
      "lean": "bastion",
      "primary": {
        "signal": 223,
        "regen": 48,
        "restore": 96
      },
      "secondary": {
        "reduction": 6,
        "restore": 24
      },
      "effect": {
        "when": "start",
        "do": "shield%",
        "value": 8
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "Bedrock bosses"
        }
      ],
      "flavour": "A restart that keeps the lights on.",
      "why": "Start every fight shielded, as a Bastion."
    },
    {
      "id": "root-of-trust",
      "name": "Root of Trust",
      "base": "hypervisor-escape",
      "level": 50,
      "primary": {
        "damage": [
          102,
          128
        ]
      },
      "secondary": {
        "crit": 12,
        "critDamage": 24
      },
      "effect": {
        "when": "crit",
        "do": "buff",
        "value": 4,
        "cycles": 2,
        "stacks": 5
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8,
          "planned": "INIT"
        }
      ],
      "flavour": "Everything above it is only as sound as this.",
      "why": "Crit to hit harder for a while."
    },
    {
      "id": "umbrella-policy",
      "name": "Umbrella Policy",
      "faction": "halcyon",
      "base": "socks-tunnel",
      "level": 8,
      "primary": {
        "signal": 45,
        "reduction": 1
      },
      "effect": {
        "when": "always",
        "if": "below-half",
        "do": "taken%",
        "value": 6
      },
      "sources": [
        {
          "kind": "feud"
        }
      ],
      "flavour": "Pays out once every other policy has.",
      "why": "Take less damage while you're low."
    },
    {
      "id": "mews",
      "name": "Mews",
      "faction": "kestrel",
      "base": "tty-upgrade",
      "level": 8,
      "primary": {
        "signal": 18,
        "regen": 4,
        "restore": 12
      },
      "effect": {
        "when": "crit",
        "do": "restore%",
        "value": 2
      },
      "sources": [
        {
          "kind": "feud"
        }
      ],
      "flavour": "Somewhere quiet to come back to between hunts.",
      "why": "Heal on every crit."
    },
    {
      "id": "blank-check",
      "name": "Blank Check",
      "faction": "glassjaw",
      "base": "weaponized-exploit",
      "level": 8,
      "primary": {
        "damage": [
          11,
          14
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-healthiest",
        "do": "damage%",
        "value": 15
      },
      "sources": [
        {
          "kind": "feud"
        }
      ],
      "flavour": "Nobody asks what it was spent on.",
      "why": "Open on the healthiest part."
    },
    {
      "id": "carrier-wave",
      "name": "Sideband",
      "faction": "lantern",
      "base": "weaponized-exploit",
      "level": 8,
      "primary": {
        "damage": [
          11,
          14
        ]
      },
      "effect": {
        "when": "answer",
        "do": "refund",
        "value": 1
      },
      "sources": [
        {
          "kind": "feud"
        }
      ],
      "flavour": "Under the static, the count never stops.",
      "why": "Answer tells to bring every skill back sooner."
    },
    {
      "id": "descant",
      "name": "Descant",
      "faction": "nullchoir",
      "base": "cron-job",
      "level": 8,
      "primary": {
        "damage": 4,
        "signal": 16,
        "payload": 2
      },
      "effect": {
        "when": "custom",
        "do": "dot%",
        "value": 10
      },
      "sources": [
        {
          "kind": "feud"
        }
      ],
      "flavour": "A second voice above the tune, never quite on it.",
      "why": "Boost your burns and helpers at any level."
    },
    {
      "id": "governor",
      "name": "Governor",
      "base": "vpn-cascade",
      "level": 14,
      "primary": {
        "signal": 88,
        "reduction": 3
      },
      "effect": {
        "when": "custom",
        "do": "governor",
        "value": 25
      },
      "sources": [
        {
          "kind": "boss",
          "id": "centrifuge"
        }
      ],
      "flavour": "Spin it down, and everything after spins down with it.",
      "secondary": {
        "regen": 4,
        "evasion": 4
      },
      "why": "Blunt parts that attack again and again."
    },
    {
      "id": "cascade-failure",
      "name": "Cascade Failure",
      "base": "exploit-chain",
      "level": 14,
      "primary": {
        "damage": [
          17,
          21
        ]
      },
      "effect": {
        "when": "custom",
        "do": "slow-hit",
        "value": 20
      },
      "sources": [
        {
          "kind": "boss",
          "id": "centrifuge"
        }
      ],
      "flavour": "Stop one wheel and the next one tears loose.",
      "secondary": {
        "crit": 6,
        "critDamage": 10
      },
      "why": "Delay attacks to damage their parts."
    },
    {
      "id": "paper-trail",
      "name": "Paper Trail",
      "base": "exploit-chain",
      "level": 12,
      "primary": {
        "damage": [
          16,
          20
        ]
      },
      "effect": {
        "when": "custom",
        "do": "windup%",
        "value": 50
      },
      "sources": [
        {
          "kind": "boss",
          "id": "shakedown"
        }
      ],
      "flavour": "Every demand leaves a receipt somewhere.",
      "secondary": {
        "crit": 5,
        "critDamage": 9
      },
      "why": "Call off a boss's wind-up in time."
    },
    {
      "id": "shakedown-escrow",
      "name": "Payment Plan",
      "base": "root-shell",
      "level": 12,
      "primary": {
        "signal": 38,
        "regen": 8
      },
      "effect": {
        "when": "custom",
        "do": "late",
        "value": 2
      },
      "sources": [
        {
          "kind": "boss",
          "id": "shakedown"
        }
      ],
      "flavour": "Held by a third party until the deadline. The third party is late.",
      "secondary": {
        "reduction": 1,
        "evasion": 3
      },
      "why": "Buy time against a boss's enrage."
    },
    {
      "id": "privacy-screen",
      "name": "Privacy Screen",
      "base": "restricted-shell-escape",
      "level": 18,
      "primary": {
        "signal": 50,
        "regen": 10
      },
      "effect": {
        "when": "custom",
        "do": "screen"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "shouldersurfer"
        }
      ],
      "flavour": "Polarised. From the side it is a black rectangle.",
      "secondary": {
        "reduction": 1,
        "evasion": 4
      },
      "why": "Beat viruses that copy your commands."
    },
    {
      "id": "muscle-memory",
      "name": "Muscle Memory",
      "base": "loader",
      "level": 18,
      "primary": {
        "damage": 9,
        "signal": 40,
        "payload": 3.8
      },
      "effect": {
        "when": "custom",
        "do": "rhythm",
        "value": 10
      },
      "sources": [
        {
          "kind": "boss",
          "id": "shouldersurfer"
        }
      ],
      "flavour": "Two beats, then the key. Your hands knew before you did.",
      "secondary": {
        "clock": 5,
        "crit": 6
      },
      "why": "Fire on a steady two-cycle rhythm."
    },
    {
      "id": "tail-call",
      "name": "Tail Call",
      "base": "zero-click",
      "level": 19,
      "primary": {
        "damage": [
          23,
          29
        ]
      },
      "effect": {
        "when": "custom",
        "do": "break-burns"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "recursion"
        }
      ],
      "flavour": "The last thing a frame does is hand its work on.",
      "secondary": {
        "payload": 5,
        "crit": 6
      },
      "why": "Break parts while your burns run."
    },
    {
      "id": "stack-guard",
      "name": "Stack Guard",
      "base": "onion-circuit",
      "level": 19,
      "primary": {
        "signal": 104,
        "reduction": 3
      },
      "effect": {
        "when": "custom",
        "do": "break-guard",
        "value": 15
      },
      "sources": [
        {
          "kind": "boss",
          "id": "recursion"
        }
      ],
      "flavour": "A canary on every frame. It sings once, then it is gone.",
      "secondary": {
        "regen": 5,
        "evasion": 4
      },
      "why": "Brace for the hit after a break."
    },
    {
      "id": "overdraft",
      "name": "Overdraft",
      "base": "onion-circuit",
      "level": 24,
      "primary": {
        "signal": 130,
        "reduction": 4
      },
      "effect": {
        "when": "custom",
        "do": "overdraft",
        "value": 25,
        "limit": "fight"
      },
      "sources": [
        {
          "kind": "boss",
          "id": "nightdesk"
        }
      ],
      "flavour": "The desk covers it tonight. It bills you in the morning.",
      "secondary": {
        "regen": 5,
        "evasion": 5
      },
      "why": "Survive one killing hit a fight."
    },
    {
      "id": "pre-authorization",
      "name": "Pre-Authorization",
      "base": "loader",
      "level": 24,
      "primary": {
        "damage": 12,
        "signal": 51,
        "payload": 5
      },
      "effect": {
        "when": "custom",
        "do": "shield-hit",
        "value": 10
      },
      "sources": [
        {
          "kind": "boss",
          "id": "nightdesk"
        }
      ],
      "flavour": "The hold goes on the account before the charge does.",
      "secondary": {
        "reduction": 2,
        "evasion": 5
      },
      "why": "Raise a shield, then hit."
    },
    {
      "id": "changed-default",
      "name": "Changed Default",
      "base": "onion-circuit",
      "level": 24,
      "primary": {
        "signal": 130,
        "reduction": 4
      },
      "effect": [
        {
          "when": "custom",
          "do": "helpers-safe"
        },
        {
          "when": "custom",
          "do": "helper-frags%",
          "value": 50
        }
      ],
      "sources": [
        {
          "kind": "boss",
          "id": "camswarm"
        }
      ],
      "flavour": "admin, admin. Somebody finally changed it.",
      "secondary": {
        "payload": 6,
        "clock": 5
      },
      "why": "Bring helpers against fragment viruses."
    },
    {
      "id": "mass-reboot",
      "name": "Mass Reboot",
      "base": "loader",
      "level": 24,
      "primary": {
        "damage": 12,
        "signal": 51,
        "payload": 5
      },
      "effect": {
        "when": "custom",
        "do": "break-frags",
        "value": 30
      },
      "sources": [
        {
          "kind": "boss",
          "id": "camswarm"
        }
      ],
      "flavour": "Forty thousand cameras blink at once.",
      "secondary": {
        "clock": 5,
        "reduction": 2
      },
      "why": "Break parts to wipe out fragments."
    },
    {
      "id": "majority-attack",
      "name": "Majority Attack",
      "base": "wormable",
      "level": 26,
      "primary": {
        "damage": [
          32,
          40
        ]
      },
      "effect": {
        "when": "custom",
        "do": "low-parts%",
        "value": 8,
        "cap": 32
      },
      "sources": [
        {
          "kind": "boss",
          "id": "byzantine"
        }
      ],
      "flavour": "Hold more than half and the ledger says what you say.",
      "secondary": {
        "crit": 8,
        "critDamage": 14
      },
      "why": "Wear several parts down below half."
    },
    {
      "id": "quorum-sensor",
      "name": "Quorum Sensor",
      "base": "mixnet",
      "level": 26,
      "primary": {
        "signal": 140,
        "reduction": 4
      },
      "effect": {
        "when": "custom",
        "do": "second-less",
        "value": 30
      },
      "sources": [
        {
          "kind": "boss",
          "id": "byzantine"
        }
      ],
      "flavour": "It counts the votes as they come in, and it flinches at the second.",
      "secondary": {
        "regen": 6,
        "evasion": 5
      },
      "why": "Blunt the second hit in a cycle."
    },
    {
      "id": "street-atlas",
      "name": "Street Atlas",
      "base": "cron-job",
      "level": 8,
      "primary": {
        "damage": 4,
        "signal": 20,
        "payload": 2
      },
      "effect": {
        "when": "hit",
        "if": "room-new",
        "do": "damage%",
        "value": 10
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 1
        }
      ],
      "flavour": "Every alley on the Sprawl, inked in by hand, with the dead ends crossed out.",
      "secondary": {
        "crit": 4,
        "reduction": 1
      },
      "why": "Push into rooms you haven't cleared."
    },
    {
      "id": "quiet-hours",
      "name": "Quiet Hours",
      "base": "root-shell",
      "level": 13,
      "primary": {
        "signal": 37,
        "regen": 7.9,
        "restore": 21
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "stealth",
          "value": 6
        },
        {
          "when": "always",
          "if": "early",
          "do": "stat+",
          "stat": "evasion",
          "value": 6
        }
      ],
      "sources": [
        {
          "kind": "feat",
          "floor": 2
        }
      ],
      "flavour": "The routers on Backhaul log less between two and five.",
      "secondary": {
        "reduction": 1,
        "evasion": 4
      },
      "why": "Slip past the first attacks of a fight."
    },
    {
      "id": "sweetener",
      "name": "Sweetener",
      "base": "implant",
      "level": 18,
      "primary": {
        "damage": 6,
        "signal": 32
      },
      "effect": {
        "when": "custom",
        "do": "cache-heal%",
        "value": 5
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 3
        }
      ],
      "flavour": "A canary in every block, and a little sugar under each one.",
      "secondary": {
        "crit": 6,
        "reduction": 1
      },
      "why": "Heal from the caches you take."
    },
    {
      "id": "ring-main",
      "name": "Ring Main",
      "base": "onion-circuit",
      "level": 24,
      "primary": {
        "signal": 114,
        "reduction": 3
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "held",
        "cap": 4
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 4
        }
      ],
      "flavour": "One cable round Coldline, fed from both ends.",
      "secondary": {
        "regen": 5,
        "evasion": 5
      },
      "why": "Hold servers on the ring to harden."
    },
    {
      "id": "mixed-bag",
      "name": "Mixed Bag",
      "base": "polymorphic-engine",
      "level": 30,
      "primary": {
        "damage": 14,
        "signal": 59,
        "payload": 5.8
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 3,
        "scale": "specials"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 5
        }
      ],
      "flavour": "Seven kinds of trouble on Deep Core. It kept a sample of each.",
      "secondary": {
        "crit": 8,
        "reduction": 2
      },
      "why": "Fight on servers with many specials."
    },
    {
      "id": "superuser",
      "name": "Superuser",
      "base": "bootkit",
      "level": 36,
      "primary": {
        "damage": 12.9,
        "signal": 64
      },
      "effect": [
        {
          "when": "hit",
          "if": "server-held",
          "do": "damage%",
          "value": 6
        },
        {
          "when": "always",
          "if": "server-held",
          "do": "max-signal%",
          "value": 6
        }
      ],
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ],
      "flavour": "Ring zero answers to whoever holds it longest.",
      "secondary": {
        "crit": 9,
        "reduction": 2
      },
      "why": "Fight on servers you hold."
    },
    {
      "id": "bottleneck",
      "name": "Bottleneck",
      "base": "hypervisor-escape",
      "level": 42,
      "primary": {
        "damage": [
          83,
          104
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-jammed",
        "do": "damage%",
        "value": 20
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 7
        }
      ],
      "flavour": "Everything on the Sink drains toward one narrow pipe.",
      "secondary": {
        "crit": 11,
        "critDamage": 21
      },
      "why": "Jam a part, then hit it."
    },
    {
      "id": "last-mile",
      "name": "Last Mile",
      "base": "covert-channel",
      "level": 48,
      "primary": {
        "signal": 395,
        "reduction": 11
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 5,
        "scale": "parts"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 8
        }
      ],
      "flavour": "The last stretch of cable before the bedrock, and the slowest.",
      "secondary": {
        "evasion": 8,
        "regen": 10
      },
      "why": "Fight viruses with many parts."
    },
    {
      "id": "regular",
      "name": "Regular",
      "base": "cron-job",
      "level": 6,
      "primary": {
        "damage": 4,
        "signal": 19,
        "payload": 2
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "echo",
          "value": 5
        },
        {
          "when": "custom",
          "do": "echo-first"
        }
      ],
      "sources": [
        {
          "kind": "feat",
          "floor": 1
        }
      ],
      "flavour": "Same corner of SPRAWL-00 every night. The street hits back with you.",
      "secondary": {
        "crit": 4,
        "reduction": 1
      },
      "why": "Build around Echo early."
    },
    {
      "id": "dead-end",
      "name": "Dead End",
      "set": "switchback",
      "base": "socks-tunnel",
      "level": 8,
      "primary": {
        "signal": 50,
        "reduction": 1
      },
      "effect": {
        "when": "always",
        "if": "after-delay",
        "do": "stat+",
        "stat": "reduction",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 2
        }
      ]
    },
    {
      "id": "one-way",
      "name": "One Way",
      "set": "switchback",
      "base": "dropper",
      "level": 11,
      "primary": {
        "damage": 6,
        "signal": 28,
        "payload": 2.9
      },
      "effect": {
        "when": "hit",
        "if": "after-delay",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 2
        }
      ]
    },
    {
      "id": "turnout",
      "name": "Turnout",
      "set": "switchback",
      "base": "root-shell",
      "level": 14,
      "primary": {
        "signal": 38,
        "regen": 8.1,
        "restore": 22
      },
      "effect": {
        "when": "always",
        "if": "after-delay",
        "do": "stat+",
        "stat": "evasion",
        "value": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 4,
        "text": "+4% damage"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 2
        }
      ]
    },
    {
      "id": "honeycomb",
      "name": "Honeycomb",
      "base": "root-shell",
      "level": 16,
      "primary": {
        "signal": 40,
        "regen": 8.6,
        "restore": 23
      },
      "effect": {
        "when": "always",
        "do": "stat%",
        "stat": "reduction",
        "value": 100,
        "if": "early",
        "text": "Your Block counts double for the first 3 cycles of a fight."
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 3
        }
      ],
      "flavour": "Six walls to a cell, and every cell holds.",
      "secondary": {
        "reduction": 1,
        "evasion": 4
      },
      "why": "Block hard in the first three cycles."
    },
    {
      "id": "ice-pick",
      "name": "Ice Pick",
      "set": "coldstart",
      "base": "zero-click",
      "level": 19,
      "primary": {
        "damage": [
          23,
          29
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-unacted",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 4
        }
      ]
    },
    {
      "id": "rime",
      "name": "Rime",
      "set": "coldstart",
      "base": "implant",
      "level": 22,
      "primary": {
        "damage": 7,
        "signal": 35
      },
      "effect": {
        "when": "hit",
        "if": "early",
        "do": "damage+",
        "value": 4
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 4
        }
      ]
    },
    {
      "id": "thaw",
      "name": "Thaw",
      "set": "coldstart",
      "base": "onion-circuit",
      "level": 25,
      "primary": {
        "signal": 117,
        "reduction": 3
      },
      "effect": {
        "when": "always",
        "if": "early",
        "do": "stat+",
        "stat": "reduction",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 4
        }
      ]
    },
    {
      "id": "sapper",
      "name": "Sapper",
      "base": "wormable",
      "level": 28,
      "primary": {
        "damage": [
          33,
          42
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-armored",
        "do": "damage+",
        "value": 8
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 5
        }
      ],
      "flavour": "Two specials to every server on Deep Core, and a charge for each.",
      "secondary": {
        "crit": 8,
        "critDamage": 15
      },
      "why": "Hit armored parts harder."
    },
    {
      "id": "grub",
      "name": "Grub",
      "set": "bootloader",
      "base": "polymorphic-engine",
      "level": 31,
      "primary": {
        "damage": 14,
        "signal": 61,
        "payload": 5.9
      },
      "effect": {
        "when": "always",
        "if": "early",
        "do": "stat+",
        "stat": "clock",
        "value": 20
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ]
    },
    {
      "id": "chainload",
      "name": "Chainload",
      "set": "bootloader",
      "base": "bootkit",
      "level": 34,
      "primary": {
        "damage": 12.5,
        "signal": 62
      },
      "effect": {
        "when": "hit",
        "if": "early",
        "do": "crit-damage%",
        "value": 30
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ]
    },
    {
      "id": "post",
      "name": "POST",
      "set": "bootloader",
      "base": "ring-zero-shell",
      "level": 37,
      "primary": {
        "signal": 120,
        "regen": 25.8,
        "restore": 52
      },
      "effect": {
        "when": "always",
        "if": "early",
        "do": "stat+",
        "stat": "sanitize",
        "value": 40
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 4,
        "text": "+4% damage"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ]
    },
    {
      "id": "culvert",
      "name": "Culvert",
      "base": "bootkit",
      "level": 40,
      "primary": {
        "damage": 13.8,
        "signal": 68
      },
      "effect": {
        "when": "custom",
        "do": "spill",
        "value": 60
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 7
        }
      ],
      "flavour": "Everything on the Sink runs downhill, and it takes the next thing with it.",
      "secondary": {
        "crit": 10,
        "reduction": 2
      },
      "why": "Carry a break's leftover damage on."
    },
    {
      "id": "lagoon",
      "name": "Lagoon",
      "set": "atoll",
      "base": "firmware-shell",
      "level": 43,
      "primary": {
        "signal": 184,
        "regen": 40,
        "restore": 79
      },
      "effect": {
        "when": "always",
        "if": "one-left",
        "do": "stat+",
        "stat": "reduction",
        "value": 12
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 4,
        "text": "+4% damage"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 8
        }
      ]
    },
    {
      "id": "reef",
      "name": "Reef",
      "set": "atoll",
      "base": "covert-channel",
      "level": 46,
      "primary": {
        "signal": 384,
        "reduction": 11
      },
      "effect": {
        "when": "hit",
        "if": "one-left",
        "do": "crit%",
        "value": 30
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 8
        }
      ]
    },
    {
      "id": "causeway",
      "name": "Causeway",
      "set": "atoll",
      "base": "hypervisor-escape",
      "level": 49,
      "primary": {
        "damage": [
          92,
          115
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-last",
        "do": "crit-damage%",
        "value": 50
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 8
        }
      ]
    },
    {
      "id": "plumb-line",
      "name": "Plumb Line",
      "set": "fullcoverage",
      "base": "wormable",
      "level": 26,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "effect": {
        "when": "hit",
        "if": "room-new",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 6,
        "text": "+6% crit"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 5
        }
      ]
    },
    {
      "id": "field-book",
      "name": "Field Book",
      "set": "fullcoverage",
      "base": "polymorphic-engine",
      "level": 29,
      "primary": {
        "damage": 15,
        "signal": 64,
        "payload": 6.3
      },
      "effect": {
        "when": "always",
        "if": "room-new",
        "do": "stat+",
        "stat": "clock",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 8,
        "text": "+8% max Integrity"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 5
        }
      ]
    },
    {
      "id": "hi-vis",
      "name": "Hi-Vis",
      "set": "fullcoverage",
      "base": "ghost-shell",
      "level": 33,
      "primary": {
        "signal": 88,
        "regen": 19,
        "restore": 38
      },
      "effect": {
        "when": "always",
        "if": "room-new",
        "do": "stat+",
        "stat": "reduction",
        "value": 4
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ]
    },
    {
      "id": "datum",
      "name": "Datum",
      "set": "fullcoverage",
      "base": "bootkit",
      "level": 37,
      "primary": {
        "damage": 14.5,
        "signal": 72
      },
      "effect": {
        "when": "hit",
        "if": "room-new",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 3,
        "text": "+3 Block"
      },
      "sources": [
        {
          "kind": "feat",
          "floor": 6
        }
      ]
    },
    {
      "id": "waybill",
      "name": "Waybill",
      "set": "longhaul",
      "base": "cron-job",
      "level": 10,
      "primary": {
        "damage": 5,
        "signal": 23,
        "payload": 3
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "crit",
        "value": 2,
        "scale": "contracts",
        "cap": 6
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 8,
        "text": "+8% max Integrity"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "dray",
      "name": "Dray",
      "set": "longhaul",
      "base": "vpn-cascade",
      "level": 17,
      "primary": {
        "signal": 90,
        "reduction": 3
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "contracts",
        "cap": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 6,
        "text": "+6% crit"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "tailgate",
      "name": "Tailgate",
      "set": "longhaul",
      "base": "restricted-shell-escape",
      "level": 24,
      "primary": {
        "signal": 63,
        "regen": 13,
        "restore": 30
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 2,
        "scale": "contracts",
        "cap": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "freehold",
      "name": "Freehold",
      "set": "tenure",
      "base": "implant",
      "level": 33,
      "primary": {
        "damage": 10,
        "signal": 48
      },
      "effect": {
        "when": "hit",
        "if": "server-held",
        "do": "crit%",
        "value": 12
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 3,
        "text": "+3 Block"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "deed",
      "name": "Deed",
      "set": "tenure",
      "base": "ring-zero-shell",
      "level": 40,
      "primary": {
        "signal": 138,
        "regen": 29.7,
        "restore": 59
      },
      "effect": {
        "when": "always",
        "if": "server-held",
        "do": "stat+",
        "stat": "reduction",
        "value": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "sitting-tenant",
      "name": "Sitting Tenant",
      "set": "tenure",
      "base": "covert-channel",
      "level": 48,
      "primary": {
        "signal": 434,
        "reduction": 12
      },
      "effect": {
        "when": "always",
        "if": "server-held",
        "do": "taken%",
        "value": 12
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 6,
        "text": "+6% crit"
      },
      "sources": [
        {
          "kind": "feat"
        }
      ]
    },
    {
      "id": "sampler",
      "name": "Sampler",
      "base": "loader",
      "level": 20,
      "primary": {
        "damage": 10,
        "signal": 46,
        "payload": 4.4
      },
      "effect": [
        {
          "when": "answer",
          "do": "buff",
          "value": 10,
          "cycles": 2,
          "stacks": 2
        },
        {
          "when": "always",
          "if": "any-tell",
          "do": "stat+",
          "stat": "crit",
          "value": 5
        }
      ],
      "sources": [
        {
          "kind": "feat"
        }
      ],
      "flavour": "One of everything on the board, and the knack of each.",
      "secondary": {
        "crit": 7,
        "critDamage": 12
      },
      "why": "Answer tells to hit harder for two cycles."
    },
    {
      "id": "field-guide",
      "name": "Field Guide",
      "base": "wormable",
      "level": 28,
      "primary": {
        "damage": [
          37,
          46
        ]
      },
      "effect": [
        {
          "when": "hit",
          "if": "strain-fight",
          "do": "damage%",
          "value": 8
        },
        {
          "when": "hit",
          "if": "strain-fight",
          "do": "crit%",
          "value": 5
        }
      ],
      "sources": [
        {
          "kind": "feat"
        }
      ],
      "flavour": "Twenty strains drawn from life, each with a note on where it bites.",
      "secondary": {
        "crit": 8,
        "critDamage": 15
      },
      "why": "Hunt strains."
    },
    {
      "id": "no-rest",
      "name": "No Rest",
      "base": "restricted-shell-escape",
      "level": 22,
      "primary": {
        "signal": 60,
        "regen": 12,
        "restore": 29
      },
      "effect": [
        {
          "when": "always",
          "if": "unrested",
          "do": "max-signal%",
          "value": 6
        },
        {
          "when": "always",
          "if": "unrested",
          "do": "stat+",
          "stat": "regen",
          "value": 1
        }
      ],
      "sources": [
        {
          "kind": "feat"
        }
      ],
      "flavour": "Five servers in one sitting each, and no chair.",
      "secondary": {
        "reduction": 2,
        "evasion": 5
      },
      "why": "Run a whole visit without resting."
    },
    {
      "id": "long-shot",
      "name": "Long Shot",
      "base": "bootkit",
      "level": 40,
      "primary": {
        "damage": 15.2,
        "signal": 75
      },
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "crit",
          "value": 5
        },
        {
          "when": "hit",
          "if": "above-75",
          "do": "damage%",
          "value": 10
        }
      ],
      "sources": [
        {
          "kind": "feat"
        }
      ],
      "flavour": "Found them all from a distance, before anyone stood next to them.",
      "secondary": {
        "crit": 10,
        "critDamage": 20
      },
      "why": "Stay above 75% and hit harder."
    },
    {
      "id": "breakwater",
      "name": "Breakwater",
      "base": "sandbox-escape",
      "level": 41,
      "lean": "bastion",
      "primary": {
        "damage": [
          66,
          83
        ]
      },
      "secondary": {
        "crit": 6,
        "reduction": 2
      },
      "effect": {
        "when": "shielded",
        "do": "buff",
        "value": 6,
        "cycles": 2,
        "stacks": 4,
        "text": "Increases your damage by 5% for 2 cycles when you gain a shield or your shield absorbs a hit. Stacks up to 3 times."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7
        }
      ],
      "flavour": "The sea hits it all night and builds it a little higher.",
      "why": "Hit harder from behind your shield, as a Bastion."
    },
    {
      "id": "riprap",
      "name": "Riprap",
      "base": "firmware-shell",
      "level": 42,
      "lean": "breaker",
      "primary": {
        "signal": 150,
        "regen": 32,
        "restore": 65
      },
      "secondary": {
        "crit": 5
      },
      "effect": {
        "when": "cut",
        "do": "buff",
        "value": 8,
        "cycles": 2,
        "stacks": 2,
        "text": "Increases your damage by 8% for 2 cycles when you cut a part's move. Stacks up to 2 times."
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 7
        }
      ],
      "flavour": "Broken stone, dumped where the current cuts deepest.",
      "why": "Cut moves to hit harder, as a Breaker."
    },
    {
      "id": "spawning-run",
      "name": "Spawning Run",
      "base": "hypervisor-escape",
      "level": 42,
      "lean": "operator",
      "primary": {
        "damage": [
          69,
          86
        ]
      },
      "secondary": {
        "clock": 4
      },
      "effect": {
        "when": "hit",
        "do": "helper%",
        "value": 15,
        "text": "Increases the damage of your helpers by 15%."
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 7
        }
      ],
      "flavour": "Thousands go upstream. Enough of them arrive.",
      "why": "Hit harder with helpers, as an Operator."
    },
    {
      "id": "tide-table",
      "name": "Tide Table",
      "base": "firmware-rootkit",
      "level": 42,
      "primary": {
        "damage": 17,
        "signal": 83
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "answer",
        "do": "refund-skill"
      },
      "sources": [
        {
          "kind": "puzzle",
          "floor": 7
        }
      ],
      "flavour": "High water at 03:12. It is never wrong.",
      "why": "Answer a tell to fire that skill again."
    },
    {
      "id": "banked-fire",
      "name": "Banked Fire",
      "base": "firmware-shell",
      "level": 43,
      "lean": "infiltrator",
      "primary": {
        "signal": 150,
        "regen": 32,
        "restore": 65
      },
      "secondary": {
        "payload": 6
      },
      "effect": {
        "when": "hit",
        "do": "burn%",
        "value": 12,
        "text": "Increases the damage of your burns by 12%."
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 7
        }
      ],
      "flavour": "Ash on top. Red underneath until morning.",
      "why": "Burn harder, as an Infiltrator."
    },
    {
      "id": "rockfall",
      "name": "Rockfall",
      "base": "metamorphic-engine",
      "level": 45,
      "lean": "breaker",
      "primary": {
        "damage": 35,
        "signal": 145,
        "payload": 18
      },
      "secondary": {
        "crit": 5
      },
      "effect": {
        "when": "break",
        "do": "break-delay",
        "value": 1
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 8
        }
      ],
      "flavour": "One stone lets go, and the slope follows it.",
      "why": "Break parts to push attacks back, as a Breaker."
    },
    {
      "id": "relief-valve",
      "name": "Relief Valve",
      "base": "firmware-shell",
      "level": 45,
      "lean": "operator",
      "primary": {
        "signal": 185,
        "regen": 40,
        "restore": 80
      },
      "secondary": {
        "clock": 4
      },
      "effect": {
        "when": "cut",
        "do": "refund",
        "value": 1,
        "text": "Reduces all your cooldowns by 1 cycle when you cut a part's move."
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Set to lift at nine bar. It has lifted every night this week.",
      "why": "Cut moves to bring skills back, as an Operator."
    },
    {
      "id": "cutoff-wall",
      "name": "Cutoff Wall",
      "base": "metamorphic-engine",
      "level": 47,
      "lean": "bastion",
      "primary": {
        "damage": 37,
        "signal": 157,
        "payload": 19
      },
      "secondary": {
        "reduction": 2
      },
      "effect": {
        "when": "cut",
        "do": "shield",
        "value": 16,
        "text": "Shields you for 16 when you cut a part's move."
      },
      "sources": [
        {
          "kind": "vault",
          "floor": 8
        }
      ],
      "flavour": "Grout pumped down to the bedrock, so nothing seeps under the dam.",
      "why": "Cut moves to shield up, as a Bastion."
    },
    {
      "id": "bench-mark",
      "name": "Bench Mark",
      "base": "firmware-rootkit",
      "level": 48,
      "lean": "infiltrator",
      "primary": {
        "damage": 22,
        "signal": 110
      },
      "secondary": {
        "crit": 5
      },
      "effect": {
        "when": "hit",
        "if": "target-tagged",
        "do": "crit-damage%",
        "value": 20
      },
      "sources": [
        {
          "kind": "thread",
          "floor": 8
        }
      ],
      "flavour": "A brass disc in the rock. Every survey starts from it.",
      "why": "Tag parts and crit them, as an Infiltrator."
    },
    {
      "id": "flue",
      "name": "Flue",
      "base": "covert-channel",
      "level": 48,
      "primary": {
        "signal": 385,
        "reduction": 11
      },
      "secondary": {
        "payload": 6
      },
      "effect": {
        "when": "burn",
        "do": "shield",
        "value": 2,
        "text": "Shields you for 2 when one of your burns ticks."
      },
      "sources": [
        {
          "kind": "rare",
          "floor": 8
        }
      ],
      "flavour": "The heat goes up the stack and keeps the room warm on the way.",
      "why": "Shield up as your burns tick."
    },
    {
      "id": "gully",
      "name": "Gully",
      "set": "catchment",
      "base": "sandbox-escape",
      "level": 37,
      "primary": {
        "damage": [
          60,
          76
        ]
      },
      "effect": {
        "when": "break",
        "do": "buff",
        "stat": "reduction",
        "value": 3,
        "cycles": 2
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7
        }
      ]
    },
    {
      "id": "storm-drain",
      "name": "Storm Drain",
      "set": "catchment",
      "base": "domain-front",
      "level": 39,
      "primary": {
        "signal": 271,
        "reduction": 8
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "evasion",
        "value": 2,
        "scale": "broken",
        "cap": 8
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7
        }
      ]
    },
    {
      "id": "basin",
      "name": "Basin",
      "set": "catchment",
      "base": "firmware-shell",
      "level": 42,
      "primary": {
        "signal": 150,
        "regen": 32,
        "restore": 65
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "restore",
        "value": 4,
        "scale": "broken",
        "cap": 16
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7
        }
      ]
    },
    {
      "id": "reservoir",
      "name": "Reservoir",
      "set": "catchment",
      "base": "firmware-rootkit",
      "level": 44,
      "primary": {
        "damage": 18,
        "signal": 90
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 2,
        "scale": "broken",
        "cap": 6
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7
        }
      ]
    },
    {
      "id": "rider",
      "name": "Rider",
      "set": "fineprint",
      "base": "mixnet",
      "level": 26,
      "primary": {
        "signal": 142,
        "reduction": 4
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "tells",
        "cap": 4
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Underwriting desk: its vaults and Core"
        }
      ]
    },
    {
      "id": "copay",
      "name": "Copay",
      "set": "fineprint",
      "base": "ghost-shell",
      "level": 27,
      "primary": {
        "signal": 77,
        "regen": 17,
        "restore": 33
      },
      "effect": {
        "when": "struck",
        "do": "taken%",
        "value": 20,
        "limit": "fight",
        "text": "The first hit on you each fight deals 20% less"
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Underwriting desk: its vaults and Core"
        }
      ]
    },
    {
      "id": "exclusion",
      "name": "Exclusion",
      "set": "fineprint",
      "base": "polymorphic-engine",
      "level": 30,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6
      },
      "effect": {
        "when": "hit",
        "if": "shielded",
        "do": "crit%",
        "value": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Underwriting desk: its vaults and Core"
        }
      ]
    },
    {
      "id": "premium",
      "name": "Premium",
      "set": "fineprint",
      "base": "implant",
      "level": 32,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "crit",
        "value": 2,
        "scale": "tells",
        "cap": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Underwriting desk: its vaults and Core"
        }
      ]
    },
    {
      "id": "sector",
      "name": "Sector",
      "set": "contiguous",
      "base": "wormable",
      "level": 27,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-attacked",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Defrag boards"
        }
      ]
    },
    {
      "id": "cluster",
      "name": "Cluster",
      "set": "contiguous",
      "base": "implant",
      "level": 29,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "effect": {
        "when": "always",
        "if": "any-tell",
        "do": "stat+",
        "stat": "clock",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Defrag boards"
        }
      ]
    },
    {
      "id": "allocation-table",
      "name": "Allocation Table",
      "set": "contiguous",
      "base": "polymorphic-engine",
      "level": 31,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6
      },
      "effect": {
        "when": "hit",
        "if": "target-winding",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Defrag boards"
        }
      ]
    },
    {
      "id": "stub",
      "name": "Stub",
      "set": "crypter",
      "base": "wormable",
      "level": 26,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-wearing",
        "do": "crit-damage%",
        "value": 15
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Polymorph kills"
        }
      ]
    },
    {
      "id": "junk-code",
      "name": "Junk Code",
      "set": "crypter",
      "base": "polymorphic-engine",
      "level": 28,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6
      },
      "effect": {
        "when": "hit",
        "if": "target-wearing",
        "do": "damage+",
        "value": 5
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Polymorph kills"
        }
      ]
    },
    {
      "id": "decryptor",
      "name": "Decryptor",
      "set": "crypter",
      "base": "ghost-shell",
      "level": 31,
      "primary": {
        "signal": 77,
        "regen": 17,
        "restore": 33
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "evasion",
        "value": 3,
        "scale": "chits",
        "cap": 9
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "Polymorph kills"
        }
      ]
    },
    {
      "id": "ticket",
      "name": "Ticket",
      "set": "domainadmin",
      "base": "implant",
      "level": 32,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "effect": {
        "when": "hit",
        "if": "target-repatched",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller vaults"
        }
      ],
      "secondary": {
        "payload": 5,
        "clock": 4
      }
    },
    {
      "id": "group-policy",
      "name": "Group Policy",
      "set": "domainadmin",
      "base": "mixnet",
      "level": 33,
      "primary": {
        "signal": 166,
        "reduction": 5
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "broken",
        "cap": 3
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller vaults"
        }
      ],
      "secondary": {
        "payload": 5
      }
    },
    {
      "id": "schema",
      "name": "Schema",
      "set": "domainadmin",
      "base": "ring-zero-shell",
      "level": 35,
      "primary": {
        "signal": 111,
        "regen": 24,
        "restore": 48
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 4,
        "scale": "chits",
        "cap": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller vaults"
        }
      ],
      "secondary": {
        "signal": 30
      }
    },
    {
      "id": "admin-rights",
      "name": "Admin Rights",
      "set": "domainadmin",
      "base": "sandbox-escape",
      "level": 37,
      "primary": {
        "damage": [
          56,
          71
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-bare",
        "do": "crit-damage%",
        "value": 25
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller vaults"
        }
      ],
      "secondary": {
        "payload": 5,
        "crit": 5
      }
    },
    {
      "id": "spinlock",
      "name": "Spinlock",
      "set": "semaphore",
      "base": "polymorphic-engine",
      "level": 33,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6
      },
      "effect": {
        "when": "hit",
        "if": "after-delay",
        "do": "crit-damage%",
        "value": 35
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "deadlock",
          "floor": 6
        }
      ],
      "secondary": {
        "clock": 5,
        "restore": 10
      }
    },
    {
      "id": "semaphore",
      "name": "Wait Queue",
      "set": "semaphore",
      "base": "bootkit",
      "level": 35,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "effect": {
        "when": "always",
        "if": "after-delay",
        "do": "stat+",
        "stat": "clock",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "deadlock",
          "floor": 6
        }
      ],
      "secondary": {
        "payload": 6,
        "signal": 30
      }
    },
    {
      "id": "critical-section",
      "name": "Critical Section",
      "set": "semaphore",
      "base": "ring-zero-shell",
      "level": 37,
      "primary": {
        "signal": 120,
        "regen": 26,
        "restore": 52
      },
      "effect": {
        "when": "always",
        "if": "after-delay",
        "do": "taken%",
        "value": 25
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "deadlock",
          "floor": 6
        }
      ],
      "secondary": {
        "restore": 10,
        "signal": 30
      }
    },
    {
      "id": "unlink",
      "name": "Unlink",
      "set": "hiddenprocess",
      "base": "wormable",
      "level": 32,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-burning",
        "do": "crit-damage%",
        "value": 20
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Rootkit kills"
        }
      ],
      "secondary": {
        "crit": 6
      }
    },
    {
      "id": "hollow",
      "name": "Hollow",
      "set": "hiddenprocess",
      "base": "living-off-the-land",
      "level": 34,
      "primary": {
        "damage": 20,
        "signal": 87,
        "payload": 10
      },
      "effect": {
        "when": "hit",
        "if": "target-telling",
        "do": "burn%",
        "value": 15
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Rootkit kills"
        }
      ],
      "secondary": {
        "payload": 6
      }
    },
    {
      "id": "driver",
      "name": "Driver",
      "set": "hiddenprocess",
      "base": "bootkit",
      "level": 36,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "effect": {
        "when": "always",
        "if": "no-helper",
        "do": "stat+",
        "stat": "crit",
        "value": 6
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Rootkit kills"
        }
      ],
      "secondary": {
        "payload": 6,
        "crit": 4
      }
    },
    {
      "id": "hatch",
      "name": "Hatch",
      "set": "watertight",
      "base": "domain-front",
      "level": 34,
      "primary": {
        "signal": 216,
        "reduction": 6
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "do": "stack",
        "over": 15,
        "stat": "evasion",
        "value": 4,
        "cap": 12,
        "text": "Each attack that lands for more than 15% of your max health adds 4% Evasion for the rest of the fight, up to 12%."
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Kestrel ICE on floor 6"
        }
      ]
    },
    {
      "id": "seal-plate",
      "name": "Seal Plate",
      "set": "watertight",
      "base": "ring-zero-shell",
      "level": 36,
      "primary": {
        "signal": 120,
        "regen": 26,
        "restore": 52
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 2,
        "scale": "missing",
        "cap": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Kestrel ICE on floor 6"
        }
      ]
    },
    {
      "id": "pressure-door",
      "name": "Pressure Door",
      "set": "watertight",
      "base": "bootkit",
      "level": 38,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "effect": {
        "when": "struck",
        "if": "big-hit",
        "do": "stack",
        "over": 25,
        "stat": "crit",
        "value": 4,
        "cap": 12,
        "text": "Each attack that lands for more than 25% of your max health adds 4% crit for the rest of the fight, up to 12%."
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Kestrel ICE on floor 6"
        }
      ]
    },
    {
      "id": "installment",
      "name": "Installment",
      "base": "implant",
      "level": 28,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "secondary": {
        "clock": 4
      },
      "effect": {
        "when": "custom",
        "do": "part-first%",
        "value": 10,
        "every": 3,
        "text": "Your first hit on each part every 3 cycles deals 10% more."
      },
      "sources": [
        {
          "kind": "boss",
          "id": "graceperiod"
        }
      ],
      "flavour": "Small amounts, on time, for as long as it takes.",
      "why": "Spread your hits across the parts."
    },
    {
      "id": "late-fee",
      "name": "Late Fee",
      "base": "wormable",
      "level": 28,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 15,
        "if": "target-repatched",
        "text": "Increases your damage by 15% on a part whose ◆ came back this fight."
      },
      "sources": [
        {
          "kind": "boss",
          "id": "graceperiod"
        }
      ],
      "flavour": "Charged on the first of the month to anything still standing.",
      "why": "Punish parts that patch their ◆ back."
    },
    {
      "id": "antibody",
      "name": "Antibody",
      "base": "wormable",
      "level": 32,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "secondary": {
        "accuracy": 4
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 40,
        "if": "target-healed",
        "text": "Increases your damage by 40% on a part that healed this cycle."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "PARASITE"
        }
      ],
      "flavour": "It learns the shape of whatever is feeding and waits there.",
      "why": "Hit parts that heal."
    },
    {
      "id": "tourniquet",
      "name": "Tourniquet",
      "base": "mixnet",
      "level": 32,
      "primary": {
        "signal": 166,
        "reduction": 5
      },
      "secondary": {
        "reduction": 2
      },
      "effect": {
        "when": "custom",
        "do": "siphon-less",
        "value": 50,
        "text": "Siphons that hit you deal 50% less and heal half as much."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "PARASITE"
        }
      ],
      "flavour": "Tight enough to hurt. Tight enough to stop it.",
      "why": "Fight viruses that siphon you."
    },
    {
      "id": "hidden-service",
      "name": "Hidden Service",
      "base": "implant",
      "level": 30,
      "primary": {
        "damage": 7,
        "signal": 37
      },
      "secondary": {
        "evasion": 4
      },
      "effect": {
        "when": "custom",
        "do": "halve-every",
        "value": 8,
        "text": "Every 8 cycles, the next attack on you deals half."
      },
      "sources": [
        {
          "kind": "boss",
          "id": "exitnode"
        }
      ],
      "flavour": "An address that answers, from a machine nobody has ever found.",
      "why": "Take a half hit every eight cycles."
    },
    {
      "id": "tail-circuit",
      "name": "Tail Circuit",
      "base": "wormable",
      "level": 30,
      "primary": {
        "damage": [
          35,
          44
        ]
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "hit",
        "if": "even-cycle",
        "do": "damage%",
        "value": 20
      },
      "sources": [
        {
          "kind": "boss",
          "id": "exitnode"
        }
      ],
      "flavour": "Three hops out, and the last one remembers everything.",
      "why": "Save big hits for even cycles."
    },
    {
      "id": "moral-hazard",
      "name": "Moral Hazard",
      "base": "sandbox-escape",
      "level": 40,
      "primary": {
        "damage": [
          60,
          76
        ]
      },
      "secondary": {
        "crit": 6
      },
      "effect": {
        "when": "hit",
        "do": "damage%",
        "value": 3,
        "scale": "tells",
        "cap": 30,
        "text": "Increases your damage by 3% for each tell that landed on you this fight, up to 30%."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "ACTUARY"
        }
      ],
      "flavour": "Covered for every loss, so it stopped counting them.",
      "why": "Hit harder for every tell you take."
    },
    {
      "id": "reinsurance",
      "name": "Reinsurance",
      "base": "domain-front",
      "level": 40,
      "primary": {
        "signal": 271,
        "reduction": 8
      },
      "secondary": {
        "reduction": 3
      },
      "effect": {
        "when": "struck",
        "do": "reinsure",
        "value": 30,
        "cycles": 2,
        "limit": "fight",
        "text": "The first time each fight a hit takes more than 30% of your max Integrity, the excess comes back as a shield over 2 cycles."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 5,
          "planned": "ACTUARY"
        }
      ],
      "flavour": "The insurer's insurer pays last, and pays in full.",
      "why": "Turn a huge hit into a shield."
    },
    {
      "id": "syscall-table",
      "name": "Syscall Table",
      "base": "living-off-the-land",
      "level": 34,
      "primary": {
        "damage": 20,
        "signal": 87,
        "payload": 10
      },
      "secondary": {
        "clock": 5
      },
      "effect": {
        "when": "custom",
        "do": "varied%",
        "value": 5,
        "cap": 25,
        "text": "Each different skill you land in a row adds 5% damage, up to 25%. Repeating one resets it."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "RING ZERO"
        }
      ],
      "flavour": "Three hundred numbered entries, and every call goes through one of them.",
      "why": "Fire a different skill every cycle."
    },
    {
      "id": "ring-minus-one",
      "name": "Ring Minus One",
      "base": "bootkit",
      "level": 34,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "custom",
        "do": "ready-wait%",
        "value": 15,
        "cycles": 2,
        "text": "A skill fired after waiting ready for 2 cycles deals 15% more."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "RING ZERO"
        }
      ],
      "flavour": "Below the kernel, the hypervisor watches the clock and waits.",
      "why": "Hold a skill back, then fire it."
    },
    {
      "id": "load-path",
      "name": "Load Path",
      "base": "sandbox-escape",
      "level": 36,
      "primary": {
        "damage": [
          54,
          69
        ]
      },
      "secondary": {
        "crit": 6
      },
      "effect": {
        "when": "custom",
        "do": "armor-bleed",
        "value": 15,
        "text": "A hit that breaks a ◆ still deals 15% of its damage to the part."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BRICKWALL"
        }
      ],
      "flavour": "Every wall carries its weight down to something.",
      "why": "Hit through ◆ as you strip it."
    },
    {
      "id": "recovery-mode",
      "name": "Recovery Mode",
      "base": "living-off-the-land",
      "level": 36,
      "primary": {
        "damage": 20,
        "signal": 87,
        "payload": 10
      },
      "secondary": {
        "regen": 6
      },
      "effect": {
        "when": "custom",
        "do": "cap-every",
        "value": 15,
        "every": 6,
        "text": "Below half Integrity, every 6 cycles the next hit on you is capped at 15% of your max Integrity."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BRICKWALL"
        }
      ],
      "flavour": "Hold the button down for ten seconds and it comes back plain.",
      "why": "Stay alive below half against big hits."
    },
    {
      "id": "notice-period",
      "name": "Notice Period",
      "base": "living-off-the-land",
      "level": 36,
      "primary": {
        "damage": 20,
        "signal": 87,
        "payload": 10
      },
      "secondary": {
        "clock": 5
      },
      "effect": {
        "when": "custom",
        "do": "tell-cd",
        "value": 1,
        "text": "When a part starts a tell, your shortest cooldown drops by 1."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BULKHEAD"
        }
      ],
      "flavour": "They always say when it is coming. Most people just stop listening.",
      "why": "See a tell coming and fire sooner."
    },
    {
      "id": "pressure-relief",
      "name": "Pressure Relief",
      "base": "ring-zero-shell",
      "level": 36,
      "primary": {
        "signal": 120,
        "regen": 26,
        "restore": 52
      },
      "secondary": {
        "reduction": 2
      },
      "effect": {
        "when": "custom",
        "do": "delayed-less",
        "value": 20,
        "text": "An attack you delayed deals 20% less when it lands."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BULKHEAD"
        }
      ],
      "flavour": "A spring, a seat and a little hiss before the bang.",
      "why": "Delay attacks to soften them."
    },
    {
      "id": "generator",
      "name": "Generator",
      "base": "bootkit",
      "level": 34,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "secondary": {
        "accuracy": 4
      },
      "effect": {
        "when": "custom",
        "do": "reach",
        "text": "When the part you aim at is out of reach, your command hits the next part at full."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BLACKOUT"
        }
      ],
      "flavour": "Diesel in the basement, enough for one floor at a time.",
      "why": "Keep hitting when your target slips out of reach."
    },
    {
      "id": "ups",
      "name": "UPS",
      "base": "ring-zero-shell",
      "level": 34,
      "primary": {
        "signal": 105,
        "regen": 23,
        "restore": 46
      },
      "secondary": {
        "regen": 6
      },
      "effect": {
        "when": "always",
        "do": "taken%",
        "value": 20,
        "if": "early",
        "text": "For the first 3 cycles of a fight, hits on you deal 20% less."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "BLACKOUT"
        }
      ],
      "flavour": "Eleven minutes of battery and a beep nobody can find.",
      "why": "Take less in the first three cycles."
    },
    {
      "id": "dkom",
      "name": "DKOM",
      "base": "polymorphic-engine",
      "level": 33,
      "primary": {
        "damage": 15,
        "signal": 65,
        "payload": 6
      },
      "secondary": {
        "crit": 4
      },
      "effect": {
        "when": "custom",
        "do": "surfaced%",
        "value": 25,
        "text": "Your first hit on a part that just became hittable deals 25% more."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Rootkit kills"
        }
      ],
      "flavour": "It unlinks itself from the list and keeps running.",
      "why": "Hit parts as they come back into reach."
    },
    {
      "id": "golden-ticket",
      "name": "Golden Ticket",
      "base": "bootkit",
      "level": 36,
      "primary": {
        "damage": 13,
        "signal": 62
      },
      "effect": [
        {
          "when": "always",
          "do": "max-signal%",
          "value": 6,
          "text": "Increases your max Integrity by 6%."
        },
        {
          "when": "custom",
          "do": "first-shield-x2",
          "text": "Your first shield each fight is doubled."
        }
      ],
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller Core vault"
        }
      ],
      "flavour": "Signed with a key nobody changed in ten years.",
      "secondary": {
        "reduction": 2,
        "evasion": 6
      },
      "why": "Open each fight with a double shield."
    },
    {
      "id": "pass-the-hash",
      "name": "Pass the Hash",
      "base": "sandbox-escape",
      "level": 35,
      "primary": {
        "damage": [
          52,
          66
        ]
      },
      "secondary": {
        "crit": 6
      },
      "effect": {
        "when": "custom",
        "do": "crit-pass",
        "value": 3,
        "text": "A critical strike makes your next hit on a different part a critical strike too. Works once every 3 cycles."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 6,
          "planned": "Domain Controller vaults"
        }
      ],
      "flavour": "Nobody asked for the password. The hash was enough.",
      "why": "Chain crits from part to part."
    },
    {
      "id": "grabber",
      "name": "Grabber",
      "set": "smashandgrab",
      "base": "sandbox-escape",
      "level": 38,
      "primary": {
        "damage": [
          55,
          68
        ]
      },
      "effect": {
        "when": "hit",
        "if": "target-healed",
        "do": "crit%",
        "value": 10
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "Stealer kills"
        }
      ]
    },
    {
      "id": "clipper",
      "name": "Clipper",
      "set": "smashandgrab",
      "base": "living-off-the-land",
      "level": 40,
      "primary": {
        "damage": 26,
        "signal": 112,
        "payload": 13
      },
      "effect": {
        "when": "shielded",
        "do": "buff",
        "stat": "crit",
        "value": 5,
        "cycles": 2
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "Stealer kills"
        }
      ]
    },
    {
      "id": "dropzone",
      "name": "Dropzone",
      "set": "smashandgrab",
      "base": "firmware-rootkit",
      "level": 42,
      "primary": {
        "damage": 17,
        "signal": 83
      },
      "effect": {
        "when": "always",
        "if": "shielded",
        "do": "stat+",
        "stat": "evasion",
        "value": 5
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "Stealer kills"
        }
      ]
    },
    {
      "id": "pay-slip",
      "name": "Pay Slip",
      "set": "payroll",
      "base": "living-off-the-land",
      "level": 39,
      "primary": {
        "damage": 26,
        "signal": 112,
        "payload": 13
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "restore",
        "value": 3,
        "scale": "cycles",
        "cap": 18
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            7,
            7
          ]
        }
      ]
    },
    {
      "id": "direct-deposit",
      "name": "Direct Deposit",
      "set": "payroll",
      "base": "domain-front",
      "level": 41,
      "primary": {
        "signal": 256,
        "reduction": 7
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "reads",
        "cap": 4
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "reduction",
        "value": 2,
        "text": "+2 Block"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            7,
            7
          ]
        }
      ]
    },
    {
      "id": "year-end",
      "name": "Year End",
      "set": "payroll",
      "base": "firmware-shell",
      "level": 43,
      "primary": {
        "signal": 154,
        "regen": 33,
        "restore": 66
      },
      "effect": {
        "when": "hit",
        "if": "late",
        "do": "damage+",
        "value": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "clock",
        "value": 5,
        "text": "+5% Clock Speed"
      },
      "sources": [
        {
          "kind": "thread",
          "floor": [
            7,
            7
          ]
        }
      ]
    },
    {
      "id": "hop",
      "name": "Hop",
      "set": "backbone",
      "base": "living-off-the-land",
      "level": 38,
      "primary": {
        "damage": 22,
        "signal": 94,
        "payload": 10
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 2,
        "scale": "standing",
        "cap": 8
      },
      "green": {
        "when": "hit",
        "do": "dmg%",
        "value": 5,
        "text": "+5% damage"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "routing",
          "floor": 7
        }
      ],
      "secondary": {
        "damage": 8
      }
    },
    {
      "id": "crc",
      "name": "CRC",
      "set": "backbone",
      "base": "bootkit",
      "level": 41,
      "primary": {
        "damage": 16,
        "signal": 79
      },
      "effect": {
        "when": "crit",
        "do": "heal",
        "value": 3
      },
      "green": {
        "when": "always",
        "do": "signal%",
        "value": 6,
        "text": "+6% max Integrity"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "routing",
          "floor": 7
        }
      ],
      "secondary": {
        "crit": 6
      }
    },
    {
      "id": "broadcast-storm",
      "name": "Broadcast Storm",
      "set": "backbone",
      "base": "hypervisor-escape",
      "level": 44,
      "primary": {
        "damage": [
          75,
          93
        ]
      },
      "effect": {
        "when": "hit",
        "do": "damage+",
        "value": 2,
        "scale": "standing",
        "cap": 8
      },
      "green": {
        "when": "always",
        "do": "stat",
        "stat": "crit",
        "value": 5,
        "text": "+5% crit"
      },
      "sources": [
        {
          "kind": "puzzle",
          "id": "routing",
          "floor": 7
        }
      ],
      "secondary": {
        "crit": 6,
        "critDamage": 16
      }
    },
    {
      "id": "headcount",
      "name": "Headcount",
      "base": "domain-front",
      "level": 40,
      "primary": {
        "signal": 256,
        "reduction": 7
      },
      "secondary": {
        "signal": 30
      },
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "reduction",
        "value": 1,
        "scale": "standing",
        "cap": 4
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "PAY RUN"
        }
      ],
      "flavour": "Everyone on the floor at nine, and everyone paid at five.",
      "why": "Block more against many-part viruses."
    },
    {
      "id": "check-valve",
      "name": "Check Valve",
      "base": "covert-channel",
      "level": 44,
      "primary": {
        "signal": 324,
        "reduction": 9
      },
      "secondary": {
        "reduction": 3
      },
      "effect": {
        "when": "custom",
        "do": "break-less",
        "value": 40,
        "text": "Damage from a part breaking deals 40% less to you."
      },
      "sources": [
        {
          "kind": "lair",
          "floor": 7,
          "planned": "SUMP"
        }
      ],
      "flavour": "Water goes one way through it, and the flap stays shut on the backwash.",
      "why": "Break parts that blow up."
    },
    {
      "id": "creeper",
      "name": "Creeper",
      "base": "weaponized-exploit",
      "level": 8,
      "tier": "jackpot",
      "floor": 1,
      "year": 1971,
      "primary": {
        "damage": [
          9,
          12
        ],
        "signal": 12
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 1
        }
      ],
      "flavour": "I'M THE CREEPER : CATCH ME IF YOU CAN (1971)",
      "effect": {
        "when": "custom",
        "do": "splash%",
        "value": 25,
        "text": "Each of your hits also hits another part for 25%."
      },
      "why": "Every hit lands twice."
    },
    {
      "id": "elk-cloner",
      "name": "Elk Cloner",
      "base": "tty-upgrade",
      "level": 8,
      "tier": "jackpot",
      "floor": 1,
      "year": 1982,
      "primary": {
        "signal": 22,
        "regen": 5,
        "restore": 16
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 1
        }
      ],
      "flavour": "It will get on all your disks. It will infiltrate your chips. (1982)",
      "effect": {
        "when": "custom",
        "do": "nth-skill-twice",
        "value": 5,
        "text": "Every 5th damaging skill you use hits twice."
      },
      "why": "A free skill every fifth."
    },
    {
      "id": "morris-worm",
      "name": "Morris Worm",
      "base": "dropper",
      "level": 14,
      "tier": "jackpot",
      "floor": 2,
      "year": 1988,
      "primary": {
        "damage": 6,
        "signal": 28,
        "payload": 2.9
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 2
        }
      ],
      "flavour": "Written to count the machines on the net. It counted each one again and again. (1988)",
      "effect": {
        "when": "custom",
        "do": "hit-mark%",
        "value": 2,
        "text": "Each hit on a part makes it take 2% more from you for the rest of the fight."
      },
      "why": "Long fights against one part."
    },
    {
      "id": "michelangelo",
      "name": "Michelangelo",
      "base": "vpn-cascade",
      "level": 14,
      "tier": "jackpot",
      "floor": 2,
      "year": 1991,
      "primary": {
        "signal": 70,
        "reduction": 2
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 2
        }
      ],
      "flavour": "It slept on the boot sector until the sixth of March. (1991)",
      "effect": {
        "when": "custom",
        "do": "sixth-cycle",
        "value": 6,
        "text": "Every 6th cycle, your hits deal double and attacks on you deal half."
      },
      "why": "Plan your fight around the sixth cycle."
    },
    {
      "id": "melissa",
      "name": "Melissa",
      "base": "implant",
      "level": 20,
      "tier": "jackpot",
      "floor": 3,
      "year": 1999,
      "primary": {
        "damage": 6,
        "signal": 30
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 3
        }
      ],
      "flavour": "It mailed itself to the first fifty names in the address book. (1999)",
      "effect": {
        "when": "custom",
        "do": "long-status",
        "text": "Burns, helpers, Jams and Tags you put on a part last twice as long."
      },
      "why": "Burns and helpers last twice as long."
    },
    {
      "id": "iloveyou",
      "name": "ILOVEYOU",
      "base": "loader",
      "level": 20,
      "tier": "jackpot",
      "floor": 3,
      "year": 2000,
      "primary": {
        "damage": 9,
        "signal": 40,
        "payload": 3.8
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 3
        }
      ],
      "flavour": "kindly check the attached LOVELETTER coming from me. (2000)",
      "effect": {
        "when": "custom",
        "do": "turn-first",
        "value": 3,
        "text": "The first part to attack you each fight fights for you for 3 cycles."
      },
      "why": "Turn the first attacker on its own."
    },
    {
      "id": "code-red",
      "name": "Code Red",
      "base": "wormable",
      "level": 26,
      "tier": "jackpot",
      "floor": 4,
      "year": 2001,
      "primary": {
        "damage": [
          32,
          40
        ],
        "signal": 20
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 4
        }
      ],
      "flavour": "359,000 hosts in fourteen hours. (2001)",
      "effect": {
        "when": "custom",
        "do": "crit-x2",
        "text": "Doubles your critical strike chance."
      },
      "why": "Twice the critical strikes."
    },
    {
      "id": "blaster",
      "name": "Blaster",
      "base": "implant",
      "level": 26,
      "tier": "jackpot",
      "floor": 4,
      "year": 2003,
      "primary": {
        "damage": 6,
        "signal": 30
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 4
        }
      ],
      "flavour": "The machine will shut down in 60 seconds. (2003)",
      "effect": [
        {
          "when": "always",
          "do": "stat+",
          "stat": "clock",
          "value": 15,
          "text": "Adds 15% Clock Speed, and raises the Clock Speed cap from 25% to 40%."
        },
        {
          "when": "always",
          "do": "cap+",
          "stat": "clock",
          "value": 15,
          "quiet": true
        }
      ],
      "why": "Clock Speed past its cap."
    },
    {
      "id": "mydoom",
      "name": "Mydoom",
      "base": "polymorphic-engine",
      "level": 32,
      "tier": "jackpot",
      "floor": 5,
      "year": 2004,
      "primary": {
        "damage": 13,
        "signal": 55,
        "payload": 5.4
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 5
        }
      ],
      "flavour": "The fastest mail worm of its year. (2004)",
      "effect": {
        "when": "custom",
        "do": "all-cd",
        "value": 1,
        "text": "Reduces all your cooldowns by 1 cycle."
      },
      "why": "Every skill comes back sooner."
    },
    {
      "id": "storm-worm",
      "name": "Storm Worm",
      "base": "ghost-shell",
      "level": 32,
      "tier": "jackpot",
      "floor": 5,
      "year": 2007,
      "primary": {
        "signal": 70,
        "regen": 15,
        "restore": 30
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 5
        }
      ],
      "flavour": "230 dead as storm batters Europe. (2007)",
      "effect": {
        "when": "custom",
        "do": "redirect-nth",
        "value": 5,
        "text": "One attack in five on you lands on one of the virus's parts instead."
      },
      "why": "Every fifth attack hits the virus."
    },
    {
      "id": "conficker",
      "name": "Conficker",
      "base": "domain-front",
      "level": 38,
      "tier": "jackpot",
      "floor": 6,
      "year": 2008,
      "primary": {
        "signal": 227,
        "reduction": 6
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 6
        }
      ],
      "flavour": "It switched off the updates and the antivirus on every machine it took. (2008)",
      "effect": {
        "when": "custom",
        "do": "no-mend",
        "value": 2,
        "text": "Parts you hit can't heal or bring their ◆ back for 2 cycles."
      },
      "why": "Stops heals and patching on what you hit."
    },
    {
      "id": "stuxnet",
      "name": "Stuxnet",
      "base": "bootkit",
      "level": 38,
      "tier": "jackpot",
      "floor": 6,
      "year": 2010,
      "primary": {
        "damage": 12.5,
        "signal": 62
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 6
        }
      ],
      "flavour": "It spun the centrifuges out of true while the gauges read normal. (2010)",
      "effect": {
        "when": "custom",
        "do": "hit-sap%",
        "value": 15,
        "text": "Parts you hit deal 15% less damage for the rest of the fight."
      },
      "why": "What you hit hits back softer."
    },
    {
      "id": "heartbleed",
      "name": "Heartbleed",
      "base": "hypervisor-escape",
      "level": 44,
      "tier": "jackpot",
      "floor": 7,
      "year": 2014,
      "primary": {
        "damage": [
          83,
          104
        ],
        "signal": 60
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 7
        }
      ],
      "flavour": "Ask for one letter. Receive 64 kilobytes. (2014)",
      "effect": {
        "when": "custom",
        "do": "bleed%",
        "value": 1,
        "text": "Each hit takes 1% of its part's max Integrity and gives it to you."
      },
      "why": "Each hit heals you from the part."
    },
    {
      "id": "mirai",
      "name": "Mirai",
      "base": "metamorphic-engine",
      "level": 44,
      "tier": "jackpot",
      "floor": 7,
      "year": 2016,
      "primary": {
        "damage": 34,
        "signal": 142,
        "payload": 17
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 7
        }
      ],
      "flavour": "Cameras and routers on their factory passwords. admin, admin. (2016)",
      "effect": {
        "when": "custom",
        "do": "broken-fight",
        "value": 3,
        "text": "Each part you break fights for you for 3 cycles before it goes down."
      },
      "why": "Broken parts fight on your side."
    },
    {
      "id": "eternalblue",
      "name": "EternalBlue",
      "base": "hypervisor-escape",
      "level": 50,
      "tier": "jackpot",
      "floor": 8,
      "year": 2017,
      "primary": {
        "damage": [
          83,
          104
        ],
        "signal": 60
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 8
        }
      ],
      "flavour": "Leaked in April. Worming through hospitals by May. (2017)",
      "effect": {
        "when": "custom",
        "do": "crit-pierce",
        "value": 50,
        "text": "Your critical strikes ignore armor and ◆, and spread to the next part to attack at 50%."
      },
      "why": "Critical strikes go through and spread."
    },
    {
      "id": "bluekeep",
      "name": "BlueKeep",
      "base": "firmware-shell",
      "level": 50,
      "tier": "jackpot",
      "floor": 8,
      "year": 2019,
      "primary": {
        "signal": 181,
        "regen": 39,
        "restore": 78
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 8
        }
      ],
      "flavour": "Wormable, the advisory said. Patch now. (2019)",
      "effect": [
        {
          "when": "always",
          "do": "max-signal%",
          "value": 20,
          "text": "Increases your max Integrity by 20%. Heals and shields on you are 20% larger."
        },
        {
          "when": "always",
          "do": "heal%",
          "value": 20,
          "quiet": true
        },
        {
          "when": "custom",
          "do": "shield-on%",
          "value": 20,
          "quiet": true
        }
      ],
      "why": "More Integrity, bigger heals and shields."
    },
    {
      "id": "2600-hz",
      "name": "2600 Hz",
      "base": "proof-of-concept",
      "level": 4,
      "tier": "headstart",
      "floor": 1,
      "primary": {
        "damage": [
          5,
          7
        ],
        "signal": 8
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 1
        }
      ],
      "flavour": "A toy whistle from a cereal box seized the long-distance line.",
      "effect": {
        "when": "custom",
        "do": "opener-hit%",
        "value": 10,
        "text": "Your first hit each fight deals 10% more."
      },
      "why": "A harder first hit."
    },
    {
      "id": "blue-box",
      "name": "Blue Box",
      "base": "cron-job",
      "level": 6,
      "tier": "headstart",
      "floor": 1,
      "primary": {
        "damage": 4,
        "signal": 18,
        "payload": 2
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 1
        }
      ],
      "flavour": "Multi-frequency tones in a box the size of a paperback.",
      "effect": {
        "when": "custom",
        "do": "first-skill-cd",
        "value": 1,
        "text": "Your first skill each fight comes back a cycle sooner."
      },
      "why": "Your opener comes back sooner."
    },
    {
      "id": "acoustic-coupler",
      "name": "Acoustic Coupler",
      "base": "socks-tunnel",
      "level": 10,
      "tier": "headstart",
      "floor": 2,
      "primary": {
        "signal": 45,
        "reduction": 1
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 2
        }
      ],
      "flavour": "Rubber cups round the handset, 300 baud.",
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "regen",
        "value": 1,
        "text": "Adds 1 Regen."
      },
      "why": "A little more Regen."
    },
    {
      "id": "war-dialer",
      "name": "War Dialer",
      "base": "dropper",
      "level": 12,
      "tier": "headstart",
      "floor": 2,
      "primary": {
        "damage": 6,
        "signal": 28,
        "payload": 2.9
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 2
        }
      ],
      "flavour": "It dialled every number in the exchange and wrote down which ones whistled back.",
      "effect": {
        "when": "custom",
        "do": "parts-hit%",
        "value": 2,
        "cap": 6,
        "text": "Each different part you hit adds 2% damage for the fight, up to 6%."
      },
      "why": "Spread your hits for more damage."
    },
    {
      "id": "handshake",
      "name": "Handshake",
      "base": "root-shell",
      "level": 16,
      "tier": "headstart",
      "floor": 3,
      "primary": {
        "signal": 35,
        "regen": 7.5,
        "restore": 20
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 3
        }
      ],
      "flavour": "Two modems screaming at each other until they agree.",
      "effect": {
        "when": "always",
        "do": "stat+",
        "stat": "clock",
        "value": 3,
        "text": "Adds 3% Clock Speed."
      },
      "why": "A little more Clock Speed."
    },
    {
      "id": "red-box",
      "name": "Red Box",
      "base": "zero-click",
      "level": 18,
      "tier": "headstart",
      "floor": 3,
      "primary": {
        "damage": [
          22,
          28
        ],
        "signal": 16
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 3
        }
      ],
      "flavour": "The five tones of a quarter dropping into a payphone.",
      "effect": {
        "when": "custom",
        "do": "nth-hit%",
        "value": 20,
        "every": 4,
        "text": "Every 4th hit deals 20% more."
      },
      "why": "Every fourth hit lands harder."
    },
    {
      "id": "issue-49",
      "name": "Issue 49",
      "base": "implant",
      "level": 22,
      "tier": "headstart",
      "floor": 4,
      "primary": {
        "damage": 6,
        "signal": 30
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 4
        }
      ],
      "flavour": "File 14: how to overflow a buffer.",
      "effect": {
        "when": "hit",
        "if": "target-telling",
        "do": "crit%",
        "value": 10,
        "text": "Increases your critical strike chance by 10% when the target is winding up a tell."
      },
      "why": "Critical strikes on a part mid-tell."
    },
    {
      "id": "sneakernet",
      "name": "Sneakernet",
      "base": "onion-circuit",
      "level": 24,
      "tier": "headstart",
      "floor": 4,
      "primary": {
        "signal": 100,
        "reduction": 3
      },
      "sources": [
        {
          "kind": "jackpot",
          "floor": 4
        }
      ],
      "flavour": "Never underestimate the bandwidth of a station wagon full of tapes.",
      "effect": {
        "when": "always",
        "if": "early",
        "do": "stat+",
        "stat": "evasion",
        "value": 5,
        "text": "Adds 5% Evasion in the first 3 cycles of a fight."
      },
      "why": "Dodge the opening attacks."
    }
  ]
};
