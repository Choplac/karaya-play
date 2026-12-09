System.register("chunks:///_virtual/balance.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './bots.ts', './bots2.ts', './rng.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, runBotFight, botProfile, nextRandom;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      runBotFight = module.runBotFight;
    }, function (module) {
      botProfile = module.botProfile;
    }, function (module) {
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        checkTargets: checkTargets,
        formatBalance: formatBalance,
        formatTargetTable: formatTargetTable,
        runBalance: runBalance
      });
      cclegacy._RF.push({}, "39b18MG3vxJSqO0f8hzS4Qs", "balance", undefined);

      /** Per monster attack direction: what happened to the attacks from that side. */

      function quantile(sorted, q) {
        if (sorted.length === 0) return 0;
        var i = Math.min(sorted.length - 1, Math.max(0, Math.ceil(q * sorted.length) - 1));
        return sorted[i];
      }

      /** A fight seed for (monster, profile, fight index), mixed from the report seed. */
      function fightSeed(seed, m, p, i) {
        var h = {
          rng: seed ^ Math.imul(m + 1, 0x9e3779b1) ^ Math.imul(p + 1, 0x85ebca6b) ^ Math.imul(i + 1, 0xc2b2ae35) | 0
        };
        return Math.floor(nextRandom(h) * 4294967296) | 0;
      }
      function emptyLine(dir) {
        return {
          dir: dir,
          attacks: 0,
          hit: 0,
          blocked: 0,
          parried: 0,
          dodged: 0,
          guardBroken: 0,
          cancelled: 0,
          damage: 0
        };
      }
      function addFight(a, events) {
        var stagger = null;
        var line = function line(d) {
          return a.byDir[d] || (a.byDir[d] = emptyLine(d));
        };
        for (var _iterator = _createForOfIteratorHelperLoose(events), _step; !(_step = _iterator()).done;) {
          var e = _step.value;
          switch (e.type) {
            case 'windupStart':
              line(e.dir).attacks++;
              break;
            case 'windupCancelled':
              line(e.dir).cancelled++;
              break;
            case 'monsterHit':
              line(e.dir).hit++;
              line(e.dir).damage += e.damage;
              a.damageTaken += e.damage;
              break;
            case 'blocked':
              line(e.dir).blocked++;
              line(e.dir).damage += e.damage;
              a.damageTaken += e.damage;
              break;
            case 'parried':
              line(e.dir).parried++;
              break;
            case 'guardBreak':
              line(e.dir).guardBroken++;
              line(e.dir).damage += e.damage;
              a.damageTaken += e.damage;
              break;
            case 'windupFeint':
              a.feints++;
              break;
            case 'stageChange':
              a.stages++;
              break;
            case 'dodged':
              line(e.dir).dodged++;
              break;
            case 'staggerStart':
              // A stun during a parry stagger keeps counting as the stagger that is running.
              if (!stagger) stagger = e.reason;
              break;
            case 'staggerEnd':
              stagger = null;
              break;
            case 'strike':
              {
                var src = e.skillId ? 'skill:' + e.skillId : e.attack;
                a.bySource[src] = (a.bySource[src] || 0) + e.damage;
                a.strikes++;
                if (e.blocked) a.covered++;
                if (stagger === 'parry') a.inParry += e.damage;else if (stagger === 'skill') a.inStun += e.damage;
                break;
              }
            case 'refused':
              a.refused++;
              break;
          }
        }
      }

      /** Runs fightsEach bot fights per (monster, profile) and sums them up. */
      function runBalance(opts) {
        var profiles = opts.profiles.map(function (p) {
          return typeof p === 'string' ? botProfile(p) : p;
        });
        var cells = [];
        opts.monsters.forEach(function (monsterId, mi) {
          profiles.forEach(function (profile, pi) {
            var a = {
              lengths: [],
              wins: 0,
              losses: 0,
              timeouts: 0,
              damageTaken: 0,
              hpLost: 0,
              byDir: {},
              bySource: {},
              inParry: 0,
              inStun: 0,
              strikes: 0,
              covered: 0,
              refused: 0,
              feints: 0,
              stages: 0,
              mistakes: {
                wrongDir: 0,
                ignoredTell: 0,
                wrongTarget: 0,
                misreadKind: 0
              }
            };
            for (var i = 0; i < opts.fightsEach; i++) {
              var r = runBotFight({
                seed: fightSeed(opts.seed, mi, pi, i),
                monsterId: monsterId,
                profile: profile,
                tuning: opts.tuning,
                maxFightMs: opts.maxFightMs,
                speed: opts.speed
              });
              a.lengths.push(r.timeMs);
              if (r.winner === 'player') a.wins++;else if (r.winner === 'monster') a.losses++;else a.timeouts++;
              addFight(a, r.events);
              a.hpLost += r.fight.player.maxHp - r.fight.player.hp;
              a.mistakes.wrongDir += r.mistakes.wrongDir;
              a.mistakes.ignoredTell += r.mistakes.ignoredTell;
              a.mistakes.wrongTarget += r.mistakes.wrongTarget;
              a.mistakes.misreadKind += r.mistakes.misreadKind;
            }
            var n = Math.max(1, opts.fightsEach);
            var sorted = a.lengths.slice().sort(function (x, y) {
              return x - y;
            });
            var lines = Object.keys(a.byDir).sort().map(function (d) {
              return a.byDir[d];
            });
            var sum = function sum(k) {
              return lines.reduce(function (s, l) {
                return s + l[k];
              }, 0) / n;
            };
            cells.push({
              monsterId: monsterId,
              profileId: profile.id,
              fights: opts.fightsEach,
              wins: a.wins,
              losses: a.losses,
              timeouts: a.timeouts,
              winShare: a.wins / n,
              timeoutShare: a.timeouts / n,
              lengthMedianMs: quantile(sorted, 0.5),
              lengthP90Ms: quantile(sorted, 0.9),
              hpLostMean: a.hpLost / n,
              attackDamageMean: a.damageTaken / n,
              perFight: {
                attacks: sum('attacks'),
                hit: sum('hit'),
                blocked: sum('blocked'),
                parried: sum('parried'),
                dodged: sum('dodged'),
                guardBroken: sum('guardBroken'),
                cancelled: sum('cancelled')
              },
              feintsPerFight: a.feints / n,
              stageChangesPerFight: a.stages / n,
              attacksByDir: lines,
              damageBySource: a.bySource,
              damageInParryStagger: a.inParry,
              damageInSkillStun: a.inStun,
              coveredStrikeShare: a.strikes ? a.covered / a.strikes : 0,
              refusedPerFight: a.refused / n,
              mistakesPerFight: {
                wrongDir: a.mistakes.wrongDir / n,
                ignoredTell: a.mistakes.ignoredTell / n,
                wrongTarget: a.mistakes.wrongTarget / n,
                misreadKind: a.mistakes.misreadKind / n
              }
            });
          });
        });
        return {
          options: {
            monsters: opts.monsters.slice(),
            profiles: profiles.map(function (p) {
              return p.id;
            }),
            fightsEach: opts.fightsEach,
            seed: opts.seed,
            tuning: opts.tuning === undefined ? null : opts.tuning,
            speed: opts.speed === undefined ? 1 : opts.speed
          },
          cells: cells
        };
      }
      function pct(x) {
        return (x * 100).toFixed(1) + ' %';
      }
      function sec(ms) {
        return (ms / 1000).toFixed(1) + ' s';
      }

      /** The report as plain text (Markdown lists, no tables). */
      function formatBalance(r, title) {
        if (title === void 0) {
          title = 'Karaya balance report';
        }
        var out = [];
        var o = r.options;
        out.push('# ' + title, '');
        out.push('- fights per monster and profile: ' + o.fightsEach + ', seed ' + o.seed + ', tuning: ' + (o.tuning === null ? 'defaults' : JSON.stringify(o.tuning)) + ', game speed ' + o.speed + 'x');
        out.push('- profiles: ' + o.profiles.join(', '), '');
        var _loop = function _loop() {
          var m = _step2.value;
          out.push('## ' + m, '');
          var _loop2 = function _loop2() {
            var c = _step3.value;
            var totalDmg = Object.keys(c.damageBySource).reduce(function (s, k) {
              return s + c.damageBySource[k];
            }, 0) || 1;
            out.push('### ' + c.profileId);
            out.push('- wins ' + pct(c.winShare) + ', losses ' + pct(c.losses / Math.max(1, c.fights)) + ', timeouts ' + pct(c.timeoutShare));
            out.push('- fight length: median ' + sec(c.lengthMedianMs) + ', 90th percentile ' + sec(c.lengthP90Ms));
            out.push('- HP lost per fight: ' + c.hpLostMean.toFixed(1) + ' (landed attack damage ' + c.attackDamageMean.toFixed(1) + ', the killing hit counted in full)');
            var pf = c.perFight;
            out.push('- monster attacks per fight: ' + pf.attacks.toFixed(1) + ' (hit ' + pf.hit.toFixed(1) + ', blocked ' + pf.blocked.toFixed(1) + ', parried ' + pf.parried.toFixed(1) + ', dodged ' + pf.dodged.toFixed(1) + ', guard broken ' + pf.guardBroken.toFixed(1) + ', cancelled ' + pf.cancelled.toFixed(1) + '); feints ' + c.feintsPerFight.toFixed(1) + (c.stageChangesPerFight ? ', stage changes ' + c.stageChangesPerFight.toFixed(2) : ''));
            var dirs = c.attacksByDir.map(function (l) {
              return l.dir + ' ' + (l.attacks ? pct(l.hit / l.attacks) : '-') + ' landed, ' + (l.damage / Math.max(1, c.fights)).toFixed(1) + ' dmg/fight';
            }).join('; ');
            out.push('- by attack side: ' + dirs);
            var src = Object.keys(c.damageBySource).sort(function (x, y) {
              return c.damageBySource[y] - c.damageBySource[x];
            }).map(function (k) {
              return k + ' ' + pct(c.damageBySource[k] / totalDmg);
            }).join(', ');
            out.push('- player damage by source: ' + src);
            out.push('- player damage during parry staggers ' + pct(c.damageInParryStagger / totalDmg) + ', during skill stuns ' + pct(c.damageInSkillStun / totalDmg) + '; strikes into a covered side ' + pct(c.coveredStrikeShare));
            var mk = c.mistakesPerFight;
            out.push('- bot per fight: refused commands ' + c.refusedPerFight.toFixed(1) + ', wrong-side defenses ' + mk.wrongDir.toFixed(1) + ', ignored tells ' + mk.ignoredTell.toFixed(1) + ', wrong targets ' + mk.wrongTarget.toFixed(1) + ', misread special tells ' + mk.misreadKind.toFixed(1));
            out.push('');
          };
          for (var _iterator3 = _createForOfIteratorHelperLoose(r.cells.filter(function (x) {
              return x.monsterId === m;
            })), _step3; !(_step3 = _iterator3()).done;) {
            _loop2();
          }
        };
        for (var _iterator2 = _createForOfIteratorHelperLoose(o.monsters), _step2; !(_step2 = _iterator2()).done;) {
          _loop();
        }
        return out.join('\n');
      }

      // ---------------- targets ----------------

      /** One miss against data/targets.ts: the measured share is outside [min - tolerance, max + tolerance]. */
      /**
       * Compares a report with the targets (win share per monster and profile, and one profile's median fight
       * length). Win shares get `winTolerance` (share points) and lengths `lengthToleranceMs` on each side.
       */
      function checkTargets(r, targets, winTolerance, lengthToleranceMs) {
        var misses = [];
        for (var _iterator4 = _createForOfIteratorHelperLoose(r.cells), _step4; !(_step4 = _iterator4()).done;) {
          var c = _step4.value;
          var t = targets[c.monsterId];
          if (!t) continue;
          var w = t.win[c.profileId];
          if (w && (c.winShare < w[0] - winTolerance || c.winShare > w[1] + winTolerance)) {
            misses.push({
              monsterId: c.monsterId,
              profileId: c.profileId,
              what: 'win',
              measured: c.winShare,
              min: w[0],
              max: w[1]
            });
          }
          if (c.profileId === t.length.profile) {
            var l = t.length.ms;
            if (c.lengthMedianMs < l[0] - lengthToleranceMs || c.lengthMedianMs > l[1] + lengthToleranceMs) {
              misses.push({
                monsterId: c.monsterId,
                profileId: c.profileId,
                what: 'length',
                measured: c.lengthMedianMs,
                min: l[0],
                max: l[1]
              });
            }
          }
        }
        return misses;
      }

      /** Short lists of win shares per monster and profile, with the target beside each (for the report). */
      function formatTargetTable(r, targets) {
        var out = ['## Against the targets (data/targets.ts)', ''];
        var _loop3 = function _loop3() {
          var m = _step5.value;
          var t = targets[m];
          var parts = [];
          for (var _iterator6 = _createForOfIteratorHelperLoose(r.cells.filter(function (x) {
              return x.monsterId === m;
            })), _step6; !(_step6 = _iterator6()).done;) {
            var c = _step6.value;
            var w = t && t.win[c.profileId];
            parts.push(c.profileId + ' ' + pct(c.winShare) + (w ? ' (target ' + Math.round(w[0] * 100) + '-' + Math.round(w[1] * 100) + ')' : ''));
          }
          var lp = t ? t.length.profile : 'average';
          var lc = r.cells.find(function (x) {
            return x.monsterId === m && x.profileId === lp;
          });
          var len = lc ? ', ' + lp + ' median ' + sec(lc.lengthMedianMs) + (t ? ' (target ' + sec(t.length.ms[0]) + '-' + sec(t.length.ms[1]) + ')' : '') : '';
          out.push('- ' + m + ': ' + parts.join(', ') + len);
        };
        for (var _iterator5 = _createForOfIteratorHelperLoose(r.options.monsters), _step5; !(_step5 = _iterator5()).done;) {
          _loop3();
        }
        out.push('');
        return out.join('\n');
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/boot.ts", ['cc'], function (exports) {
  var cclegacy, Color, Node, Layers, UITransform, Label, director, Director, profiler, view, ResolutionPolicy, Camera, Canvas, game;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Label = module.Label;
      director = module.director;
      Director = module.Director;
      profiler = module.profiler;
      view = module.view;
      ResolutionPolicy = module.ResolutionPolicy;
      Camera = module.Camera;
      Canvas = module.Canvas;
      game = module.game;
    }],
    execute: function () {
      exports({
        makeLabel: makeLabel,
        showPage: showPage,
        startGame: startGame
      });
      cclegacy._RF.push({}, "e4c078PyCdLNZPT1lE7b616", "boot", undefined);
      var DESIGN_W = exports('DESIGN_W', 750);
      var DESIGN_H = exports('DESIGN_H', 1334);
      var root = null;
      var current = null;
      function showPage(page) {
        if (!root) return;
        if (current) current.exit();
        root.removeAllChildren();
        current = page;
        page.enter(root);
      }
      function makeLabel(parent, text, size, x, y, color) {
        if (color === void 0) {
          color = Color.WHITE;
        }
        var n = new Node('label');
        n.layer = Layers.Enum.UI_2D;
        n.addComponent(UITransform);
        var l = n.addComponent(Label);
        l.string = text;
        l.fontSize = size;
        l.lineHeight = Math.round(size * 1.25);
        l.color = color;
        n.setPosition(x, y, 0);
        parent.addChild(n);
        return l;
      }
      function buildCanvas() {
        view.setDesignResolutionSize(DESIGN_W, DESIGN_H, ResolutionPolicy.SHOW_ALL);
        var canvasNode = new Node('Canvas');
        canvasNode.layer = Layers.Enum.UI_2D;
        canvasNode.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
        var camNode = new Node('Camera');
        camNode.layer = Layers.Enum.UI_2D;
        var cam = camNode.addComponent(Camera);
        cam.projection = Camera.ProjectionType.ORTHO;
        cam.orthoHeight = DESIGN_H / 2;
        cam.near = 0;
        cam.far = 2000;
        cam.visibility = Layers.Enum.UI_2D;
        cam.clearFlags = Camera.ClearFlag.SOLID_COLOR;
        cam.clearColor = new Color(18, 18, 24, 255);
        camNode.setPosition(0, 0, 1000);
        canvasNode.addChild(camNode);
        var canvas = canvasNode.addComponent(Canvas);
        canvas.cameraComponent = cam;
        canvas.alignCanvasWithScreen = true;
        director.getScene().addChild(canvasNode);
        var r = new Node('root');
        r.layer = Layers.Enum.UI_2D;
        r.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
        canvasNode.addChild(r);
        return r;
      }
      var started = false;
      function startGame(first) {
        director.on(Director.EVENT_AFTER_SCENE_LAUNCH, function () {
          if (started) return;
          started = true;
          profiler.hideStats(); // the debug build's FPS box covered the player's bars
          root = buildCanvas();
          showPage(first());
          director.on(Director.EVENT_BEFORE_UPDATE, function () {
            if (current) current.update(game.deltaTime);
          });
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/bots.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './bots2.ts', './combat.ts', './skills.ts', './rng.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, createFight, step, botProfile, BOT_HUMAN, COMBAT, SKILLS, seedRng, nextRandom;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      createFight = module.createFight;
      step = module.step;
    }, function (module) {
      botProfile = module.botProfile;
      BOT_HUMAN = module.BOT_HUMAN;
    }, function (module) {
      COMBAT = module.COMBAT;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      seedRng = module.seedRng;
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        botDecide: botDecide,
        botObserve: botObserve,
        botSeedFor: botSeedFor,
        botView: botView,
        createBot: createBot,
        nextPerceptionMs: nextPerceptionMs,
        runBotFight: runBotFight
      });
      cclegacy._RF.push({}, "1e23068A7pPG7f/Y2kSWing", "bots", undefined);

      /** createFight's options (whatever this build of combat.ts accepts, e.g. a tuning object). */

      /** The tuning value createFight accepts, or `never` while combat.ts has none (then pass nothing). */

      var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      var INPUTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW', 'C'];

      /** What the bot may look at: what a player sees on the screen, as perceived after its reaction time. */

      /** One command the bot sent, with why. */

      /**
       * A bot for this fight. `speed` is the game speed (fight clock = speed x real time): reaction, gesture gaps
       * and timing error are human times in real ms, so in fight ms they are multiplied by the speed.
       */
      function createBot(profile, seed, fight, speed) {
        if (speed === void 0) {
          speed = 1;
        }
        var b = {
          profile: typeof profile === 'string' ? botProfile(profile) : profile,
          speed: speed,
          rng: seedRng(seed),
          nextGestureAtMs: 0,
          perceptions: [],
          // The screen before the first move: the starting guard is known.
          belief: {
            guard: fight.monster.guard.slice(),
            staggered: false,
            tell: null
          },
          plan: null,
          releasePending: false,
          combo: [],
          comboStartedAtMs: 0,
          log: [],
          mistakes: {
            wrongDir: 0,
            ignoredTell: 0,
            wrongTarget: 0,
            misreadKind: 0
          }
        };
        // The fight appearing on screen is a change like any other: the first move needs a reaction.
        b.nextGestureAtMs = fight.timeMs + reactionMs(b);
        return b;
      }

      // ---------------- randomness (the bot's own) ----------------

      function normal(b, mean, sd) {
        var u = nextRandom(b);
        if (u <= 0) u = 1e-12;
        var v = nextRandom(b);
        return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      }
      function reactionMs(b) {
        var r = b.profile.reaction;
        var floor = Math.max(r.minMs, BOT_HUMAN.minReactionMs);
        var x = normal(b, r.meanMs, r.sdMs);
        return Math.round(Math.min(Math.max(x, floor), r.meanMs + 4 * r.sdMs) * b.speed);
      }
      function gestureGapMs(b) {
        var g = b.profile.gesture;
        var min = Math.max(g.minGapMs, BOT_HUMAN.minGestureGapMs);
        var extra = g.extraMeanMs > 0 ? -g.extraMeanMs * Math.log(1 - nextRandom(b)) : 0;
        return Math.round((min + extra) * b.speed);
      }
      function chance(b, p) {
        return p > 0 && nextRandom(b) < p;
      }
      function pickOne(b, list) {
        return list[Math.floor(nextRandom(b) * list.length)];
      }

      // ---------------- seeing ----------------

      /** Hands the bot what just happened on screen; it notices each moment after a reaction draw. */
      function botObserve(b, events) {
        var i = 0;
        while (i < events.length) {
          var at = events[i].atMs;
          var group = [];
          while (i < events.length && events[i].atMs === at) group.push(events[i++]);
          var last = b.perceptions.length ? b.perceptions[b.perceptions.length - 1].seenAtMs : 0;
          // Noticed in order: a later change is never noticed before an earlier one.
          var seenAtMs = Math.max(at + reactionMs(b), last);
          b.perceptions.push({
            atMs: at,
            seenAtMs: seenAtMs,
            events: group
          });
        }
      }

      /** When the bot will next notice something, or Infinity. */
      function nextPerceptionMs(b) {
        return b.perceptions.length ? b.perceptions[0].seenAtMs : Infinity;
      }
      function absorb(b, now) {
        while (b.perceptions.length && b.perceptions[0].seenAtMs <= now) {
          var p = b.perceptions.shift();
          for (var _iterator = _createForOfIteratorHelperLoose(p.events), _step; !(_step = _iterator()).done;) {
            var e = _step.value;
            switch (e.type) {
              case 'windupStart':
                b.belief.tell = {
                  dir: e.dir,
                  kind: e.kind,
                  startedAtMs: e.atMs,
                  hitAtMs: e.hitAtMs,
                  seenAtMs: p.seenAtMs,
                  feintAtMs: null
                };
                b.plan = null;
                break;
              case 'windupFeint':
                // The pose jumped to another side: answer the new side with the same kind of defense.
                if (b.belief.tell) {
                  b.belief.tell.dir = e.dir;
                  b.belief.tell.feintAtMs = e.atMs;
                }
                if (b.plan && (b.plan.action === 'block' || b.plan.action === 'parry')) {
                  b.plan.dir = e.dir;
                  b.plan.feintAtMs = e.atMs;
                  if (b.plan.action === 'block') {
                    b.plan.done = false;
                    b.plan.actAtMs = p.seenAtMs;
                  } else if (b.plan.done) {
                    b.plan.done = false;
                    b.plan.actAtMs = p.seenAtMs;
                  }
                }
                break;
              case 'windupCancelled':
                b.belief.tell = null;
                b.plan = null;
                break;
              case 'monsterHit':
              case 'blocked':
              case 'parried':
              case 'dodged':
                b.belief.tell = null;
                b.plan = null;
                b.releasePending = true;
                break;
              case 'guardChange':
                b.belief.guard = e.guard.slice();
                break;
              case 'staggerStart':
                b.belief.staggered = true;
                break;
              case 'staggerEnd':
                b.belief.staggered = false;
                break;
            }
          }
        }
      }

      /** The bot's view at fight time: own state from the fight, the monster from what it has noticed. */
      function botView(b, f) {
        absorb(b, f.timeMs);
        var p = f.player;
        return {
          timeMs: f.timeMs,
          player: {
            hp: p.hp,
            stamina: p.stamina,
            maxStamina: p.maxStamina,
            block: p.block ? {
              dir: p.block.dir,
              sinceMs: p.block.sinceMs
            } : null,
            dodging: !!p.dodge,
            busyUntilMs: p.busyUntilMs,
            stunUntilMs: p.stunUntilMs,
            combo: p.combo.map(function (c) {
              return c.input;
            })
          },
          monster: {
            guard: b.belief.guard.slice(),
            staggered: b.belief.staggered,
            tell: b.belief.tell ? _extends({}, b.belief.tell) : null
          }
        };
      }

      // ---------------- deciding ----------------

      function neighbour(b, d) {
        var i = DIRS.indexOf(d);
        return DIRS[(i + (chance(b, 0.5) ? 1 : DIRS.length - 1)) % DIRS.length];
      }
      function makePlan(b, v, f) {
        var t = v.monster.tell;
        var prof = b.profile;
        var plan = {
          tellStartedAtMs: t.startedAtMs,
          action: 'ignore',
          dir: t.dir,
          actAtMs: v.timeMs,
          done: false,
          feintAtMs: t.feintAtMs
        };
        if (chance(b, prof.mistakes.ignoreTell)) {
          b.mistakes.ignoredTell++;
          return plan;
        }
        var w = prof.defense;
        var total = w.parry + w.block + w.dodge;
        var r = nextRandom(b) * total;
        var action = 'block';
        if ((r -= w.parry) < 0) action = 'parry';else if ((r -= w.block) < 0) action = 'block';else action = 'dodge';
        // A special tell (its own colour on screen): a bot that reads it answers the only way that works.
        if (t.kind !== 'normal') {
          if (chance(b, prof.reads.tellKind)) action = t.kind === 'unblockable' ? 'dodge' : 'parry';else b.mistakes.misreadKind++;
        }
        if (action === 'dodge' && v.player.stamina < COMBAT.staminaCost.dodge) action = 'block';
        if (action !== 'dodge' && v.player.stamina <= 0) return plan; // cannot block: takes the hit
        plan.action = action;
        if (action !== 'dodge' && chance(b, prof.mistakes.wrongDir)) {
          b.mistakes.wrongDir++;
          plan.dir = neighbour(b, t.dir);
        }
        var sd = prof.timing.sdMs * b.speed;
        // Parry: aim at the middle of the window the screen shows (the gold arc).
        if (action === 'parry') plan.actAtMs = Math.round(t.hitAtMs - f.tuning.parryWindowMs / 2 + normal(b, 0, sd));else if (action === 'dodge') plan.actAtMs = Math.round(t.hitAtMs - prof.timing.dodgeAimBeforeHitMs + normal(b, 0, sd));
        if (plan.actAtMs < v.timeMs) plan.actAtMs = v.timeMs;
        return plan;
      }
      function skillById(id) {
        for (var _iterator2 = _createForOfIteratorHelperLoose(SKILLS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          if (s.id === id) return s;
        }
        return null;
      }
      function plainCost(i) {
        return i === 'C' ? COMBAT.staminaCost.stab : COMBAT.staminaCost.slash;
      }
      function comboCost(s) {
        var c = s.staminaCost;
        for (var i = 0; i < s.combo.length - 1; i++) c += plainCost(s.combo[i]);
        return c;
      }
      function inputCommand(i) {
        return i === 'C' ? {
          kind: 'stab'
        } : {
          kind: 'slash',
          dir: i
        };
      }
      function chooseSkill(b, v, f) {
        var prof = b.profile;
        var p = prof.skills.useWhenStaggered;
        var use = v.monster.staggered ? p : prof.skills.useInNeutral;
        if (!chance(b, use)) return null;
        var budget = v.player.stamina - prof.attack.staminaReserve;
        for (var _iterator3 = _createForOfIteratorHelperLoose(prof.skills.prefer), _step3; !(_step3 = _iterator3()).done;) {
          var id = _step3.value;
          var s = skillById(id);
          if (!s || (f.player.skillRanks[id] || 0) <= 0) continue;
          if (comboCost(s) > budget) continue;
          var hitSide = s.combo[s.combo.length - 1];
          if (prof.skills.checksGuard && !s.strike.ignoresGuardOnHitSide && v.monster.guard.indexOf(hitSide) >= 0) continue;
          return s;
        }
        return null;
      }
      function choosePlainAttack(b, v) {
        var prof = b.profile;
        var budget = v.player.stamina - prof.attack.staminaReserve;
        var open = INPUTS.filter(function (i) {
          return v.monster.guard.indexOf(i) < 0;
        });
        var target;
        if (open.length === 0 || chance(b, prof.mistakes.wrongTarget)) {
          target = pickOne(b, INPUTS);
          if (v.monster.guard.indexOf(target) >= 0) b.mistakes.wrongTarget++;
        } else {
          var openDirs = open.filter(function (i) {
            return i !== 'C';
          });
          var centreOpen = open.indexOf('C') >= 0;
          if (centreOpen && (openDirs.length === 0 || chance(b, prof.attack.stabShare))) target = 'C';else target = pickOne(b, openDirs);
        }
        if (plainCost(target) > budget) return null;
        return target;
      }
      function wait(at) {
        return {
          command: null,
          why: 'attack',
          answersTellAtMs: null,
          wakeAtMs: at
        };
      }

      /** Next attack (combo input or plain), or a wait. Assumes a gesture is allowed now. */
      function offense(b, v, f) {
        var now = v.timeMs;
        if (v.player.dodging) return wait(now + BOT_HUMAN.recheckMs);
        if (now < v.player.busyUntilMs) return wait(v.player.busyUntilMs);
        if (b.combo.length > 0) {
          // The game's combo is the last inputs it accepted; drop ours if it no longer matches or is too late.
          var late = now - b.comboStartedAtMs > COMBAT.comboWindowMs - BOT_HUMAN.comboSafetyMs;
          if (late) b.combo = [];
        }
        if (b.combo.length > 0) {
          var next = b.combo[0];
          var cost = b.combo.length === 1 ? 0 : plainCost(next); // last input: skill cost already budgeted
          if (v.player.stamina >= cost) {
            b.combo.shift();
            return {
              command: inputCommand(next),
              why: 'combo',
              answersTellAtMs: null,
              wakeAtMs: now
            };
          }
          b.combo = [];
        }
        var s = chooseSkill(b, v, f);
        if (s) {
          b.combo = s.combo.slice(1);
          b.comboStartedAtMs = now;
          return {
            command: inputCommand(s.combo[0]),
            why: 'combo',
            answersTellAtMs: null,
            wakeAtMs: now
          };
        }
        var target = choosePlainAttack(b, v);
        if (target === null) return wait(now + BOT_HUMAN.recheckMs);
        return {
          command: inputCommand(target),
          why: 'attack',
          answersTellAtMs: null,
          wakeAtMs: now
        };
      }

      /**
       * The bot's one decision at the fight's current time: at most one command (one gesture),
       * and when it wants to decide again. Reads only botView (own state + what it has noticed).
       */
      function botDecide(b, f) {
        var v = botView(b, f);
        var now = v.timeMs;
        var prof = b.profile;
        if (v.monster.tell && !b.plan) b.plan = makePlan(b, v, f);
        if (now < b.nextGestureAtMs) return wait(b.nextGestureAtMs);
        if (now < v.player.stunUntilMs) return wait(v.player.stunUntilMs);
        var plan = b.plan;
        var defending = !!(plan && plan.action !== 'ignore' && v.monster.tell);
        if (plan && defending) {
          if (!plan.done) {
            if (now >= plan.actAtMs) {
              plan.done = true;
              var command = plan.action === 'dodge' ? {
                kind: 'dodge',
                side: chance(b, 0.5) ? 'left' : 'right'
              } : {
                kind: 'blockStart',
                dir: plan.dir
              };
              b.combo = [];
              var followsFeintAtMs = plan.feintAtMs !== null && plan.dir === v.monster.tell.dir ? plan.feintAtMs : null;
              return {
                command: command,
                why: 'defend',
                answersTellAtMs: plan.tellStartedAtMs,
                followsFeintAtMs: followsFeintAtMs,
                wakeAtMs: now
              };
            }
            // A parry needs a fresh hold: lift a block already held on that side first.
            if (plan.action === 'parry' && v.player.block && v.player.block.dir === plan.dir) {
              return {
                command: {
                  kind: 'blockStop'
                },
                why: 'reset',
                answersTellAtMs: null,
                wakeAtMs: plan.actAtMs
              };
            }
            var margin = prof.attack.duringWindupMarginMs;
            if (margin !== null && plan.actAtMs - now >= margin && !v.player.block) {
              var d = offense(b, v, f);
              if (d.command) return d;
            }
            return wait(plan.actAtMs);
          }
          return wait(now + BOT_HUMAN.recheckMs); // holding the block / in the dodge until the hit
        }

        if (b.releasePending || v.player.block && !v.monster.tell) {
          b.releasePending = false;
          if (v.player.block) return {
            command: {
              kind: 'blockStop'
            },
            why: 'release',
            answersTellAtMs: null,
            wakeAtMs: now
          };
        }
        return offense(b, v, f);
      }

      // ---------------- running a fight ----------------

      /** Default bot seed for a fight seed (any fixed mixing; keeps the bot's draws apart from the fight's). */
      function botSeedFor(seed) {
        return Math.imul(seed ^ 0x5bd1e995, 0x27d4eb2d) + 0x165667b1 | 0;
      }

      /** The earliest moment a fight timer can fire: used only to cut steps, never shown to the bot. */
      function nextFightTimerMs(f) {
        var t = f.monster.phaseUntilMs;
        var w = f.monster.windup;
        if (w && w.feintAtMs !== null && w.feintAtMs < t) t = w.feintAtMs;
        if (f.player.dodge && f.player.dodge.untilMs < t) t = f.player.dodge.untilMs;
        if (f.player.stunUntilMs > 0 && f.player.stunUntilMs < t) t = f.player.stunUntilMs;
        return t;
      }

      /** One whole fight played by a bot. Deterministic from the options. */
      function runBotFight(opts) {
        var fightOptions = {
          seed: opts.seed,
          monsterId: opts.monsterId
        };
        if (opts.skillRanks) fightOptions.skillRanks = opts.skillRanks;
        if (opts.perkRanks) fightOptions.perkRanks = opts.perkRanks;
        if (opts.tuning !== undefined) fightOptions.tuning = opts.tuning;
        var fight = createFight(fightOptions);
        var bot = createBot(opts.profile, opts.botSeed === undefined ? botSeedFor(opts.seed) : opts.botSeed, fight, opts.speed === undefined ? 1 : opts.speed);
        var maxMs = opts.maxFightMs === undefined ? BOT_HUMAN.maxFightMs : opts.maxFightMs;
        var log = [];
        var events = [];
        while (!fight.winner && fight.timeMs < maxMs) {
          var now = fight.timeMs;
          var d = botDecide(bot, fight);
          var commands = [];
          if (d.command) {
            var _d$followsFeintAtMs;
            commands.push(d.command);
            bot.log.push({
              atMs: now,
              command: d.command,
              answersTellAtMs: d.answersTellAtMs,
              why: d.why,
              followsFeintAtMs: (_d$followsFeintAtMs = d.followsFeintAtMs) != null ? _d$followsFeintAtMs : null
            });
            bot.nextGestureAtMs = now + gestureGapMs(bot);
          }
          var next = Math.min(d.command ? bot.nextGestureAtMs : d.wakeAtMs, nextFightTimerMs(fight), nextPerceptionMs(bot), maxMs);
          if (!(next > now)) next = now + 1;
          var out = step(fight, commands, next - now);
          log.push({
            dtMs: next - now,
            commands: commands
          });
          for (var _iterator4 = _createForOfIteratorHelperLoose(out), _step4; !(_step4 = _iterator4()).done;) {
            var e = _step4.value;
            events.push(e);
          }
          botObserve(bot, out);
        }
        return {
          winner: fight.winner,
          timedOut: !fight.winner,
          timeMs: fight.timeMs,
          fight: fight,
          events: events,
          log: log,
          fightOptions: fightOptions,
          botLog: bot.log,
          mistakes: bot.mistakes
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/bots2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('botProfile', botProfile);
      cclegacy._RF.push({}, "79bacnCXZhNwKG6DsywCfn7", "bots", undefined); // Bot player profiles for the balance report (docs/components/bots/USE.md). EVERY number in
      // this file is an agent's guess at how a beginner, an average and an expert phone player
      // behaves; none comes from Eric's outline or from measured players. Change them here.
      /** Limits every bot obeys, whatever its profile (agent's guesses at a human on a phone). */
      var BOT_HUMAN = exports('BOT_HUMAN', {
        /** No reaction is ever faster than this. */
        minReactionMs: 150,
        /** No two gestures closer than this. */
        minGestureGapMs: 100,
        /** A combo is dropped if its next input would come this close to the end of the combo window. */
        comboSafetyMs: 100,
        /** A bot waiting for stamina or a free moment looks again after this long. */
        recheckMs: 50,
        /** A fight still running after this long ends as a timeout (counted, not a win). */
        maxFightMs: 180000
      });
      var BOT_PROFILES = exports('BOT_PROFILES', {
        beginner: {
          id: 'beginner',
          reaction: {
            meanMs: 450,
            sdMs: 120,
            minMs: 250
          },
          gesture: {
            minGapMs: 220,
            extraMeanMs: 200
          },
          defense: {
            block: 0.7,
            dodge: 0.25,
            parry: 0.05
          },
          timing: {
            dodgeAimBeforeHitMs: 175,
            sdMs: 130
          },
          reads: {
            tellKind: 0.6
          },
          mistakes: {
            wrongDir: 0.15,
            ignoreTell: 0.15,
            wrongTarget: 0.3
          },
          attack: {
            stabShare: 0.3,
            staminaReserve: 0,
            duringWindupMarginMs: null
          },
          skills: {
            useWhenStaggered: 0.1,
            useInNeutral: 0.02,
            prefer: ['piercingThrust'],
            checksGuard: false
          }
        },
        average: {
          id: 'average',
          reaction: {
            meanMs: 300,
            sdMs: 70,
            minMs: 180
          },
          gesture: {
            minGapMs: 160,
            extraMeanMs: 100
          },
          defense: {
            block: 0.5,
            parry: 0.35,
            dodge: 0.15
          },
          timing: {
            dodgeAimBeforeHitMs: 175,
            sdMs: 80
          },
          reads: {
            tellKind: 0.85
          },
          mistakes: {
            wrongDir: 0.07,
            ignoreTell: 0.06,
            wrongTarget: 0.12
          },
          attack: {
            stabShare: 0.4,
            staminaReserve: 15,
            duringWindupMarginMs: null
          },
          skills: {
            useWhenStaggered: 0.5,
            useInNeutral: 0.05,
            prefer: ['piercingThrust', 'risingMoon'],
            checksGuard: false
          }
        },
        expert: {
          id: 'expert',
          reaction: {
            meanMs: 200,
            sdMs: 40,
            minMs: 150
          },
          gesture: {
            minGapMs: 120,
            extraMeanMs: 40
          },
          defense: {
            parry: 0.8,
            block: 0.15,
            dodge: 0.05
          },
          timing: {
            dodgeAimBeforeHitMs: 175,
            sdMs: 45
          },
          reads: {
            tellKind: 0.97
          },
          mistakes: {
            wrongDir: 0.02,
            ignoreTell: 0.01,
            wrongTarget: 0.03
          },
          attack: {
            stabShare: 0.5,
            staminaReserve: 25,
            duringWindupMarginMs: 350
          },
          skills: {
            useWhenStaggered: 0.95,
            useInNeutral: 0.1,
            prefer: ['risingMoon', 'piercingThrust', 'crossCut'],
            checksGuard: true
          }
        }
      });

      /** The three skill levels the report runs by default. */
      var DEFAULT_BOT_PROFILES = exports('DEFAULT_BOT_PROFILES', ['beginner', 'average', 'expert']);

      /**
       * One-option probes: the expert with one choice forced, to see if a single move wins everything
       * or is useless. Run with `balance.ts --probes`.
       */
      var BOT_PROBES = exports('BOT_PROBES', {
        'expert-blockOnly': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-blockOnly',
          defense: {
            block: 1,
            parry: 0,
            dodge: 0
          }
        }),
        'expert-dodgeOnly': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-dodgeOnly',
          defense: {
            block: 0,
            parry: 0,
            dodge: 1
          }
        }),
        'expert-noSkills': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-noSkills',
          skills: _extends({}, BOT_PROFILES.expert.skills, {
            useWhenStaggered: 0,
            useInNeutral: 0
          })
        }),
        'expert-stabOnly': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-stabOnly',
          attack: _extends({}, BOT_PROFILES.expert.attack, {
            stabShare: 1
          }),
          skills: _extends({}, BOT_PROFILES.expert.skills, {
            useWhenStaggered: 0,
            useInNeutral: 0
          })
        }),
        'beginner-blockOnly': _extends({}, BOT_PROFILES.beginner, {
          id: 'beginner-blockOnly',
          defense: {
            block: 1,
            parry: 0,
            dodge: 0
          }
        }),
        'beginner-noDefense': _extends({}, BOT_PROFILES.beginner, {
          id: 'beginner-noDefense',
          mistakes: _extends({}, BOT_PROFILES.beginner.mistakes, {
            ignoreTell: 1
          })
        })
      });

      /** A profile by id, from the three levels or the probes. */
      function botProfile(id) {
        var p = BOT_PROFILES[id] || BOT_PROBES[id];
        if (!p) throw new Error('unknown bot profile: ' + id);
        return p;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/changes.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "27a81XVQOlNlo9uDOw0hrJo", "changes", undefined); // What changed for the player, newest first. The build stamp on every page and the "What's new" panel read
      // this list and nothing else. Rule: every change a player can notice adds one entry at the TOP of this list in
      // the same commit, with the next build number, the Pacific time of the commit and one or two sentences in
      // plain player words (no code names). See games/karaya/docs/components/whatsnew/USE.md.
      var CHANGES = exports('CHANGES', [{
        build: 5,
        date: '2026-12-08 20:05',
        text: 'Ten monsters, one per floor, the tenth a two-stage boss: pick any after a fight. Monsters hold a pose, then strike. Purple attacks must be dodged, white ones parried; blocks cost health and can break; feints.'
      }, {
        build: 4,
        date: '2026-12-08 19:40',
        text: "The build number and this What's new list are at the bottom of the fight screen. Copy in the Tune panel now works in WeChat too, and the Tune panel fully hides the fight behind it."
      }, {
        build: 3,
        date: '2026-12-08 19:31',
        text: 'New Tune button at the top left: ten sliders change how the fight feels (speed, wind-up time, parry window, damage and more). Your changes stay on this phone; Copy puts the list on the clipboard.'
      }, {
        build: 2,
        date: '2026-12-08 15:44',
        text: 'Speed buttons at the top right: play at 0.25x, 0.5x or 1x. Fights start at 0.5x. The small debug box that covered your bars is gone.'
      }, {
        build: 1,
        date: '2026-12-08 15:30',
        text: 'First playable duel: swipe to slash, tap the monster to stab, hold on a side to block (just before the hit to parry), flick at a screen edge to dodge. After each fight, fight again or pick one of three monsters.'
      }]);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/character.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './character2.ts', './combat.ts', './skills.ts', './tuning.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, playerStrikeGapMs, CHARACTER, GENDERS, RACES, PERK_COST_PER_RANK, STAT_IDS, SKILL_UNLOCKS, PERKS, COMBAT, SKILLS, DEFAULT_TUNING;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      playerStrikeGapMs = module.playerStrikeGapMs;
    }, function (module) {
      CHARACTER = module.CHARACTER;
      GENDERS = module.GENDERS;
      RACES = module.RACES;
      PERK_COST_PER_RANK = module.PERK_COST_PER_RANK;
      STAT_IDS = module.STAT_IDS;
      SKILL_UNLOCKS = module.SKILL_UNLOCKS;
    }, function (module) {
      PERKS = module.PERKS;
      COMBAT = module.COMBAT;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      DEFAULT_TUNING = module.DEFAULT_TUNING;
    }],
    execute: function () {
      exports({
        addWin: addWin,
        addXp: addXp,
        buyPerk: buyPerk,
        cleanName: cleanName,
        copyCharacter: copyCharacter,
        createCharacter: createCharacter,
        isBossFloor: isBossFloor,
        markFloorCleared: markFloorCleared,
        monsterLevelForFloor: monsterLevelForFloor,
        perkPointsEarned: perkPointsEarned,
        perkPointsSpent: perkPointsSpent,
        spendStat: spendStat,
        statPointsEarned: statPointsEarned,
        statPointsSpent: statPointsSpent,
        toFightOptions: toFightOptions,
        upgradeSkill: upgradeSkill,
        xpForWin: xpForWin,
        xpToNext: xpToNext
      });
      cclegacy._RF.push({}, "0bbb41KcPtAJ6sfvPujXtH+", "character", undefined);

      /** Perks a character can buy: every perk combat knows (data/combat.ts PERKS). */

      var PERK_IDS = exports('PERK_IDS', Object.keys(PERKS));
      var ok = function ok(value) {
        return {
          ok: true,
          value: value
        };
      };
      var fail = function fail(reason) {
        return {
          ok: false,
          reason: reason
        };
      };
      var APPEARANCE_KEYS = exports('APPEARANCE_KEYS', Object.keys(CHARACTER.appearanceCounts));

      /** A copy that shares nothing with the input. */
      function copyCharacter(c) {
        return _extends({}, c, {
          appearance: _extends({}, c.appearance),
          stats: _extends({}, c.stats),
          perks: _extends({}, c.perks),
          skills: _extends({}, c.skills)
        });
      }

      // ---- creation ----

      function cleanName(name) {
        if (typeof name !== 'string') return null;
        var n = name.trim();
        if (n.length < 1 || Array.from(n).length > CHARACTER.nameMaxLength) return null;
        return n;
      }
      function validIndex(v, count) {
        return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < count;
      }

      /** A new level-1 character, or the first thing wrong with the choices. */
      function createCharacter(choices) {
        var name = cleanName(choices.name);
        if (name === null) return fail('name must be 1 to ' + CHARACTER.nameMaxLength + ' characters');
        if (!GENDERS.includes(choices.gender)) return fail('unknown gender');
        if (!Object.prototype.hasOwnProperty.call(RACES, choices.race)) return fail('unknown race');
        var appearance = {
          face: 0,
          hair: 0,
          skin: 0,
          outfit: 0
        };
        for (var _iterator = _createForOfIteratorHelperLoose(APPEARANCE_KEYS), _step; !(_step = _iterator()).done;) {
          var k = _step.value;
          var v = choices.appearance ? choices.appearance[k] : undefined;
          if (v === undefined) continue;
          if (!validIndex(v, CHARACTER.appearanceCounts[k])) return fail('appearance ' + k + ' out of range');
          appearance[k] = v;
        }
        var stats = {};
        for (var _iterator2 = _createForOfIteratorHelperLoose(STAT_IDS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          stats[s] = CHARACTER.startStat;
        }
        var perks = {};
        for (var _iterator3 = _createForOfIteratorHelperLoose(PERK_IDS), _step3; !(_step3 = _iterator3()).done;) {
          var p = _step3.value;
          perks[p] = 0;
        }
        return ok({
          name: name,
          gender: choices.gender,
          race: choices.race,
          appearance: appearance,
          level: 1,
          xp: 0,
          stats: stats,
          statPoints: 0,
          perkPoints: 0,
          perks: perks,
          skills: unlockedSkills(1, {}),
          highestFloorCleared: 0
        });
      }

      // ---- levels and experience ----

      /** EXP needed to go from `level` to level + 1 (Infinity at the cap). Outline: 50 x level^1.6. */
      function xpToNext(level) {
        if (level >= CHARACTER.levelCap) return Infinity;
        return Math.round(CHARACTER.xpCurveBase * Math.pow(level, CHARACTER.xpCurveExponent));
      }

      /** Outline 4.3: monster level ~ floor x 0.5, at least 1. */
      function monsterLevelForFloor(floor) {
        return Math.max(1, Math.round(floor * CHARACTER.monsterLevelPerFloor));
      }
      function isBossFloor(floor) {
        return floor > 0 && floor % CHARACTER.bossEvery === 0;
      }

      /** EXP a won fight gives this race against a monster of this level (before level-ups). */
      function xpForWin(race, monsterLevel, boss) {
        var lvl = Math.max(1, Math.floor(monsterLevel));
        var base = CHARACTER.xpPerWinBase * Math.pow(lvl, CHARACTER.xpPerWinExponent) * (boss ? CHARACTER.bossXpMult : 1);
        return Math.round(base * RACES[race].xpScale);
      }

      /** Skill ranks after reaching `level`: every skill unlocked by then is known (new ones at rank 1). */
      function unlockedSkills(level, skills) {
        var out = {};
        for (var _iterator4 = _createForOfIteratorHelperLoose(SKILL_UNLOCKS), _step4; !(_step4 = _iterator4()).done;) {
          var u = _step4.value;
          if (u.level <= level) out[u.id] = skills[u.id] && skills[u.id] >= 1 ? skills[u.id] : 1;
        }
        return out;
      }
      /** Adds the EXP of a won fight; levels up as often as it reaches (each level: stat and perk points). */
      function addWin(c, win) {
        return addXp(c, xpForWin(c.race, win.monsterLevel, !!win.boss));
      }

      /** Adds EXP (a whole number >= 0); at the cap extra EXP is dropped. */
      function addXp(c, amount) {
        var out = copyCharacter(c);
        var gained = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
        var startLevel = out.level;
        var before = Object.keys(out.skills);
        out.xp += gained;
        while (out.level < CHARACTER.levelCap && out.xp >= xpToNext(out.level)) {
          out.xp -= xpToNext(out.level);
          out.level += 1;
          out.statPoints += CHARACTER.statPointsPerLevel;
          out.perkPoints += CHARACTER.perkPointsPerLevel;
        }
        if (out.level >= CHARACTER.levelCap) out.xp = 0;
        out.skills = unlockedSkills(out.level, out.skills);
        var skillsUnlocked = Object.keys(out.skills).filter(function (id) {
          return !before.includes(id);
        });
        return {
          character: out,
          xpGained: gained,
          levelsGained: out.level - startLevel,
          skillsUnlocked: skillsUnlocked
        };
      }

      /** Records a cleared floor. The first clear of a boss floor gives perk points (outline: "some from bosses"). */
      function markFloorCleared(c, floor) {
        if (!Number.isInteger(floor) || floor < 1 || floor > CHARACTER.floorCount) return fail('floor out of range');
        var out = copyCharacter(c);
        if (floor > out.highestFloorCleared) {
          out.perkPoints += (bossFloorsUpTo(floor) - bossFloorsUpTo(out.highestFloorCleared)) * CHARACTER.perkPointsPerBossFloor;
          out.highestFloorCleared = floor;
        }
        return ok(out);
      }
      function bossFloorsUpTo(floor) {
        return Math.floor(Math.max(0, floor) / CHARACTER.bossEvery);
      }

      // ---- points: earned and spent (save.ts checks the same sums) ----

      function statPointsEarned(level) {
        return (level - 1) * CHARACTER.statPointsPerLevel;
      }
      function perkPointsEarned(level, highestFloorCleared) {
        return (level - 1) * CHARACTER.perkPointsPerLevel + bossFloorsUpTo(highestFloorCleared) * CHARACTER.perkPointsPerBossFloor;
      }
      function statPointsSpent(stats) {
        var n = 0;
        for (var _iterator5 = _createForOfIteratorHelperLoose(STAT_IDS), _step5; !(_step5 = _iterator5()).done;) {
          var s = _step5.value;
          n += stats[s] - CHARACTER.startStat;
        }
        return n;
      }
      function perkPointsSpent(perks, skills) {
        var n = 0;
        for (var _iterator6 = _createForOfIteratorHelperLoose(PERK_IDS), _step6; !(_step6 = _iterator6()).done;) {
          var p = _step6.value;
          n += perks[p] * PERK_COST_PER_RANK;
        }
        for (var _i = 0, _Object$keys = Object.keys(skills); _i < _Object$keys.length; _i++) {
          var _id = _Object$keys[_i];
          n += skills[_id] - 1;
        }
        return n;
      }

      // ---- spending ----

      function positiveInt(n) {
        return Number.isInteger(n) && n > 0;
      }

      /** Puts `amount` unspent stat points into one stat. */
      function spendStat(c, stat, amount) {
        if (amount === void 0) {
          amount = 1;
        }
        if (!STAT_IDS.includes(stat)) return fail('unknown stat');
        if (!positiveInt(amount)) return fail('amount must be a whole number above 0');
        if (amount > c.statPoints) return fail('not enough stat points');
        var out = copyCharacter(c);
        out.stats[stat] += amount;
        out.statPoints -= amount;
        return ok(out);
      }

      /** Raises a perk by one rank. */
      function buyPerk(c, perk) {
        if (!Object.prototype.hasOwnProperty.call(PERKS, perk)) return fail('unknown perk');
        if (c.perks[perk] >= PERKS[perk].maxRank) return fail('perk at max rank');
        if (c.perkPoints < PERK_COST_PER_RANK) return fail('not enough perk points');
        var out = copyCharacter(c);
        out.perks[perk] += 1;
        out.perkPoints -= PERK_COST_PER_RANK;
        return ok(out);
      }

      /** Raises a known skill by one rank (one perk point). */
      function upgradeSkill(c, skillId) {
        if (!Object.prototype.hasOwnProperty.call(c.skills, skillId)) return fail('skill not known');
        if (c.skills[skillId] >= CHARACTER.skillMaxRank) return fail('skill at max rank');
        if (c.perkPoints < 1) return fail('not enough perk points');
        var out = copyCharacter(c);
        out.skills[skillId] += 1;
        out.perkPoints -= 1;
        return ok(out);
      }

      // ---- what a fight needs ----

      /** Everything about the character that a fight uses. Keys not yet read by createFight are listed in USE.md. */
      /** Turns a character into the inputs of createFight; pass with `{ seed, monsterId, ...toFightOptions(c) }`. */
      function toFightOptions(c) {
        var race = RACES[c.race];
        var per = CHARACTER.perStat;
        var above = function above(s) {
          return c.stats[s] - CHARACTER.startStat;
        };
        var skillRanks = {};
        for (var _iterator7 = _createForOfIteratorHelperLoose(SKILLS), _step7; !(_step7 = _iterator7()).done;) {
          var def = _step7.value;
          if (c.skills[def.id]) skillRanks[def.id] = Math.min(c.skills[def.id], def.maxRank);
        }
        var perkRanks = {};
        for (var _iterator8 = _createForOfIteratorHelperLoose(PERK_IDS), _step8; !(_step8 = _iterator8()).done;) {
          var p = _step8.value;
          perkRanks[p] = c.perks[p];
        }
        return {
          skillRanks: skillRanks,
          perkRanks: perkRanks,
          strikeGapMs: playerStrikeGapMs(DEFAULT_TUNING, perkRanks),
          maxHp: Math.round((COMBAT.player.maxHp + above('vit') * per.vitMaxHp) * race.maxHpScale),
          maxStamina: COMBAT.player.maxStamina + above('end') * per.endMaxStamina,
          slashDamageScale: 1 + above('str') * per.strSlashDamage,
          stabDamageScale: 1 + above('agi') * per.agiStabDamage,
          skillDamageScale: 1 + above('int') * per.intSkillDamage,
          critChanceBonus: above('agi') * per.agiCritChance,
          staminaRegenScale: race.staminaRegenScale,
          dodgeScale: race.dodgeScale,
          rageBelowHpShare: race.rageBelowHpShare,
          rageDamageBonus: race.rageDamageBonus,
          combatHpRegenPerSec: race.combatHpRegenPerSec,
          poisonImmune: race.poisonImmune
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/character2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ddfb5IYDe9HiKTBuLEuvQqX", "character", undefined); // Character numbers: creation choices, races, stats, leveling, perks. "outline" = Eric's Karaya outline
      // v0.1 (sections 2, 3.3, 4.3, 5); "Eric" = his words in docs/owner-words.md; everything else is an agent's
      // guess (listed in games/karaya/docs/guesses.md, section 七) and only a starting value.
      var GENDERS = exports('GENDERS', ['male', 'female']); // outline: looks only, no stat difference
      var STAT_IDS = exports('STAT_IDS', ['str', 'agi', 'vit', 'end', 'int']); // outline: the 5 base stats

      /** What each race changes (outline section 2: one passive perk and one small weakness). 1 = no change. */
      var PLAIN = {
        xpScale: 1,
        goldScale: 1,
        maxHpScale: 1,
        staminaRegenScale: 1,
        dodgeScale: 1,
        rageBelowHpShare: 0,
        rageDamageBonus: 0,
        magicRechargeScale: 1,
        poisonImmune: false,
        combatHpRegenPerSec: 0,
        coldDamageTakenScale: 1,
        armorScale: 1,
        findScale: 1
      };
      var RACES = exports('RACES', {
        human: _extends({}, PLAIN, {
          id: 'human',
          name: 'Human',
          xpScale: 1.1,
          goldScale: 1.1
        }),
        orc: _extends({}, PLAIN, {
          id: 'orc',
          name: 'Orc',
          maxHpScale: 1.15,
          rageBelowHpShare: 0.3,
          rageDamageBonus: 0.2 /* agent */,
          staminaRegenScale: 0.9
        }),
        elf: _extends({}, PLAIN, {
          id: 'elf',
          name: 'Elf',
          dodgeScale: 1.1,
          magicRechargeScale: 0.9 /* agent */,
          maxHpScale: 0.9
        }),
        lizardfolk: _extends({}, PLAIN, {
          id: 'lizardfolk',
          name: 'Lizardfolk',
          poisonImmune: true,
          combatHpRegenPerSec: 0.5 /* agent */,
          coldDamageTakenScale: 1.15 /* agent */
        }),

        dwarf: _extends({}, PLAIN, {
          id: 'dwarf',
          name: 'Dwarf',
          armorScale: 1.15,
          findScale: 1.2,
          dodgeScale: 0.9 /* agent */
        })
      });

      var RACE_IDS = exports('RACE_IDS', Object.keys(RACES));
      var CHARACTER = exports('CHARACTER', {
        /** Name length after trimming (agent). */
        nameMaxLength: 12,
        /** Appearance choices (outline: face, hair, skin/scale colour, starting outfit); how many of each (agent: placeholders until Eric's art). */
        appearanceCounts: {
          face: 4,
          hair: 4,
          skin: 4,
          outfit: 3
        },
        /** Every stat at creation, the same for every race (agent). */
        startStat: 5,
        /** outline section 5. */
        levelCap: 125,
        /** outline: EXP to next level = xpCurveBase x level^xpCurveExponent (rounded). */
        xpCurveBase: 50,
        xpCurveExponent: 1.6,
        /** outline: +3 stat points and +1 perk point per level. */
        statPointsPerLevel: 3,
        perkPointsPerLevel: 1,
        /** outline: "plus some from bosses": perk points for the first clear of a boss floor (amount agent). */
        perkPointsPerBossFloor: 1,
        /** outline: every 10th floor is a boss; 250 floors. */
        bossEvery: 10,
        floorCount: 250,
        /** outline: monster level ~ floor x 0.5 (at least 1, rounded: agent). */
        monsterLevelPerFloor: 0.5,
        /** EXP for a won fight = xpPerWinBase x monsterLevel^xpPerWinExponent, x bossXpMult for a boss (agent:
         * about five wins against monsters of your own level give one level). */
        xpPerWinBase: 10,
        xpPerWinExponent: 1.6,
        bossXpMult: 3,
        /** What one stat point above startStat gives (agent). */
        perStat: {
          vitMaxHp: 5,
          // VIT: max HP (outline)
          endMaxStamina: 3,
          // END: stamina (outline)
          strSlashDamage: 0.02,
          // STR: slash damage (outline), +2% per point
          agiStabDamage: 0.02,
          // AGI: stab damage (outline), +2% per point
          agiCritChance: 0.002,
          // AGI: critical chance (outline), +0.2 percentage points per point
          intSkillDamage: 0.02 // INT: skill power (outline), +2% per point
        },

        /** outline: skills upgrade "max 5". */
        skillMaxRank: 5
      });

      /** outline section 3.3: the level each skill unlocks at (rank 1, free). Ids of the first three match data/skills.ts. */
      var SKILL_UNLOCKS = exports('SKILL_UNLOCKS', [{
        id: 'crossCut',
        level: 3
      }, {
        id: 'piercingThrust',
        level: 5
      }, {
        id: 'risingMoon',
        level: 8
      }, {
        id: 'shieldBreaker',
        level: 12
      }, {
        id: 'whirlwind',
        level: 18
      }, {
        id: 'bleedingEdge',
        level: 25
      }, {
        id: 'ironWall',
        level: 30
      }, {
        id: 'arcaneBlade',
        level: 40
      }, {
        id: 'executioner',
        level: 60
      }, {
        id: 'abyssBreaker',
        level: 90
      }]);

      /**
       * Perks are bought with perk points (the same points that raise skill ranks, outline 3.3). What each perk
       * does in a fight, its max rank and its numbers live with combat: PERKS in data/combat.ts (Quick Hands,
       * Eric 2026-12-08: "he can upgrade his perks" to shorten the strike gap). Here only the price.
       */
      var PERK_COST_PER_RANK = exports('PERK_COST_PER_RANK', 1); // agent

      /** Save format version written by core/save.ts. Raise it with a migration when the Character shape changes. */
      var SAVE_VERSION = exports('SAVE_VERSION', 1);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/clipboard.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('copyText', copyText);
      cclegacy._RF.push({}, "7561dwZ/m9K0Il3XDoqxPw9", "clipboard", undefined); // Puts text on the clipboard where the platform allows it. WeChat: wx.setClipboardData (WeChat shows its own
      // small "copied" toast). Browser: navigator.clipboard (needs a secure page such as http://127.0.0.1 or https).
      // Anywhere else (no clipboard, refused permission, a call that throws) it reports false and the caller shows
      // the text to read instead. Only files in platform/ may touch `wx`.
      function wxClipboard() {
        return typeof wx !== 'undefined' && wx && typeof wx.setClipboardData === 'function' ? wx : null;
      }
      function copyText(text) {
        try {
          var w = wxClipboard();
          if (w) {
            return new Promise(function (resolve) {
              try {
                w.setClipboardData({
                  data: text,
                  success: function success() {
                    return resolve(true);
                  },
                  fail: function fail() {
                    return resolve(false);
                  }
                });
              } catch (_unused) {
                resolve(false);
              }
            });
          }
          var nav = globalThis.navigator;
          if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
            return nav.clipboard.writeText(text).then(function () {
              return true;
            }, function () {
              return false;
            });
          }
        } catch (_unused2) {
          // fall through
        }
        return Promise.resolve(false);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/combat.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "88222dw1lRBM426dxFzzP8u", "combat", undefined);
      // Combat numbers. "outline" = Eric's Karaya outline v0.1 section 3.2/3.3; "Eric 2026-12-08" = his timing
      // request (docs/owner-words.md); everything else is an agent's choice (listed in
      // docs/components/combat/USE.md and docs/guesses.md) and only a starting value.

      var COMBAT = exports('COMBAT', {
        player: {
          maxHp: 100,
          // agent
          maxStamina: 100 // agent
        },

        staminaCost: {
          slash: 10,
          // outline
          stab: 6,
          // outline
          blockPerHit: 8,
          // outline (a heavy attack costs more: its blockCostScale, data/monsters.ts)
          dodge: 15 // outline
        },

        staminaRegen: {
          perSec: 12,
          // agent
          restedPerSec: 30,
          // agent: "regen is faster when you don't act" (outline)
          restAfterMs: 800,
          // agent: idle this long (and not holding block) to get the rested rate
          whileBlockingPerSec: 4 // agent: holding a block slows regen, so holding it all the time is not free
        },

        attack: {
          slash: {
            damage: 12,
            critChance: 0.05
          },
          // agent
          stab: {
            damage: 8,
            critChance: 0.25
          } // agent: "fast, low stamina, high crit" (outline)
        },

        critMultiplier: 1.75,
        // agent
        coveredSideDamageFactor: 0.2,
        // agent: "blocked (little damage)" (outline)
        parryWindowMs: 150,
        // agent: a block that starts during the strike (Eric's 0.15 s) parries; outline said 0.3 s
        parryStaggerMs: 1500,
        // agent: the counter window after a parry
        blockedHitDamageFactor: 0.25,
        // agent: a blocked monster hit still chips this share of its damage
        /** Guard break: a block that runs out of stamina, or a plain block against a parry-only attack. */
        guardBreak: {
          stunMs: 900,
          // agent: no attack, block or dodge for this long
          damageFactor: 1 // agent: the breaking hit lands in full
        },

        dodgeMs: 350,
        // agent: hits landing during this time miss
        comboWindowMs: 1500 // outline: "three inputs in a row (within 1.5 s)"
      });

      /**
       * Eric 2026-12-08: "when monster strikes, it will hold the pose for a while (0.25s) and then strike (0.15s).
       * The monster's initial strike gaps is like (1s per strike) ... lv 50 monster strike gap is 0.3s per strike.
       * Lv 100 monster strike gap is 0.1 s per strike."
       */
      var MONSTER_TIMING = exports('MONSTER_TIMING', {
        holdMs: 250,
        // Eric 2026-12-08
        strikeMs: 150,
        // Eric 2026-12-08
        /** Strike gap at these levels: a table anyone can change. Levels 1, 50, 100 are Eric's; the others are his
         * assistant's suggested in-between points (guesses). Between two points the gap shrinks by the same factor
         * per level (agent's choice); past the last point it keeps the last factor. Levels in increasing order. */
        gapAnchors: [{
          level: 1,
          gapMs: 1000
        },
        // Eric 2026-12-08
        {
          level: 10,
          gapMs: 800
        },
        // guess: his assistant's timing chart
        {
          level: 25,
          gapMs: 550
        },
        // guess: his assistant's timing chart
        {
          level: 50,
          gapMs: 300
        },
        // Eric 2026-12-08
        {
          level: 75,
          gapMs: 170
        },
        // guess: his assistant's timing chart
        {
          level: 100,
          gapMs: 100
        },
        // Eric 2026-12-08
        {
          level: 125,
          gapMs: 70
        } // guess: his assistant's timing chart
        ]
      });

      /**
       * Eric 2026-12-08: "When player is moving finger for strike, there should also be a strike gap. For example
       * lv 1 player the strike gap is (0.7s per strike) as player levels up( he can upgrade his perks ...".
       */
      var PLAYER_TIMING = exports('PLAYER_TIMING', {
        strikeGapMs: 700 // Eric 2026-12-08 (level 1)
      });

      /** Perks that change combat. Ranks come from the character (later item); createFight takes them. */
      var PERKS = exports('PERKS', {
        /** Reading of Eric's "upgrade his perks": a shorter strike gap. Name, -50 ms per rank, 0.25 s floor and
         * 10 ranks (1 rank per 5 levels, his assistant's chart) are guesses. */
        quickHands: {
          name: 'Quick Hands',
          gapPerRankMs: 50,
          minGapMs: 250,
          maxRank: 10
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/combat2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat.ts', './skills.ts', './tuning.ts', './monster.ts', './rng.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, COMBAT, PERKS, DEFAULT_SKILL_RANKS, SKILLS, resolveTuning, monsterType, startGap, onPlayerStrike, checkStage, feintSwitch, currentStage, gapEnd, gapMiddle, attackById, restoreGuardAfterAttack, afterAttack, seedRng, nextRandom;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      COMBAT = module.COMBAT;
      PERKS = module.PERKS;
    }, function (module) {
      DEFAULT_SKILL_RANKS = module.DEFAULT_SKILL_RANKS;
      SKILLS = module.SKILLS;
    }, function (module) {
      resolveTuning = module.resolveTuning;
    }, function (module) {
      monsterType = module.monsterType;
      startGap = module.startGap;
      onPlayerStrike = module.onPlayerStrike;
      checkStage = module.checkStage;
      feintSwitch = module.feintSwitch;
      currentStage = module.currentStage;
      gapEnd = module.gapEnd;
      gapMiddle = module.gapMiddle;
      attackById = module.attackById;
      restoreGuardAfterAttack = module.restoreGuardAfterAttack;
      afterAttack = module.afterAttack;
    }, function (module) {
      seedRng = module.seedRng;
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        createFight: createFight,
        playerStrikeGapMs: playerStrikeGapMs,
        replayFight: replayFight,
        step: step
      });
      cclegacy._RF.push({}, "a4d30RzX1hAyJQ/C3zkrquI", "combat", undefined);
      /** The player's strike gap: the tuning's level-1 gap, shortened by Quick Hands ranks, never under its floor. */
      function playerStrikeGapMs(tuning, perkRanks) {
        var q = PERKS.quickHands;
        var rank = Math.max(0, Math.min(q.maxRank, perkRanks.quickHands || 0));
        var base = tuning.playerStrikeGapMs;
        if (rank === 0) return base;
        return Math.max(Math.min(q.minGapMs, base), base - rank * q.gapPerRankMs);
      }

      /** A new fight at time 0, both sides full. */
      function createFight(opts) {
        var type = monsterType(opts.monsterId);
        var ranks = opts.skillRanks || DEFAULT_SKILL_RANKS;
        var skillRanks = {};
        for (var _i = 0, _Object$keys = Object.keys(ranks); _i < _Object$keys.length; _i++) {
          var id = _Object$keys[_i];
          skillRanks[id] = ranks[id];
        }
        var perkRanks = {};
        if (opts.perkRanks) for (var _i2 = 0, _Object$keys2 = Object.keys(opts.perkRanks); _i2 < _Object$keys2.length; _i2++) {
          var _id = _Object$keys2[_i2];
          perkRanks[_id] = opts.perkRanks[_id];
        }
        var tuning = resolveTuning(opts.tuning);
        var f = {
          timeMs: 0,
          seed: opts.seed,
          rng: seedRng(opts.seed),
          winner: null,
          tuning: tuning,
          player: {
            hp: COMBAT.player.maxHp,
            maxHp: COMBAT.player.maxHp,
            stamina: COMBAT.player.maxStamina,
            maxStamina: COMBAT.player.maxStamina,
            block: null,
            dodge: null,
            busyUntilMs: 0,
            lastActionAtMs: 0,
            combo: [],
            skillRanks: skillRanks,
            perkRanks: perkRanks,
            strikeGapMs: playerStrikeGapMs(tuning, perkRanks),
            stunUntilMs: 0
          },
          monster: {
            typeId: type.id,
            hp: type.maxHp,
            maxHp: type.maxHp,
            stage: 0,
            guard: type.stages[0].guardSets[0].slice(),
            guardSetIndex: 0,
            phase: 'idle',
            phaseUntilMs: 0,
            gapRestMs: 0,
            windup: null,
            repeat: null
          }
        };
        startGap(f);
        return f;
      }

      /**
       * Applies the commands at the current time (in order), then advances the fight by dtMs,
       * resolving every timer (monster decisions, hits, stagger end, dodge end) at its exact time.
       * Mutates `f`; returns what happened, in order. Does nothing once the fight is over.
       */
      function step(f, commands, dtMs) {
        var events = [];
        if (f.winner) return events;
        if (!(dtMs >= 0)) throw new Error('dtMs must be >= 0, got ' + dtMs);
        for (var _iterator = _createForOfIteratorHelperLoose(commands), _step; !(_step = _iterator()).done;) {
          var c = _step.value;
          applyCommand(f, c, events);
          if (f.winner) return events;
        }
        var endMs = f.timeMs + dtMs;
        while (!f.winner) {
          var due = nextTimerMs(f);
          var t = due < endMs ? due : endMs;
          regenStamina(f, t);
          f.timeMs = t;
          if (due > endMs) break;
          fireTimers(f, events);
        }
        return events;
      }

      /** Runs a recorded fight from the start. Same options + same log = same state and events. */
      function replayFight(opts, log) {
        var fight = createFight(opts);
        var events = [];
        for (var _iterator2 = _createForOfIteratorHelperLoose(log), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          var out = step(fight, s.commands, s.dtMs);
          for (var _iterator3 = _createForOfIteratorHelperLoose(out), _step3; !(_step3 = _iterator3()).done;) {
            var e = _step3.value;
            events.push(e);
          }
        }
        return {
          fight: fight,
          events: events
        };
      }

      // ---------------- commands ----------------

      function refuse(f, events, command, reason) {
        events.push({
          type: 'refused',
          atMs: f.timeMs,
          command: command,
          reason: reason
        });
      }
      function endBlock(f, events, reason) {
        if (!f.player.block) return;
        f.player.block = null;
        events.push({
          type: 'blockEnd',
          atMs: f.timeMs,
          reason: reason
        });
      }
      function applyCommand(f, c, events) {
        var p = f.player;
        var now = f.timeMs;
        if (c.kind !== 'blockStop' && now < p.stunUntilMs) return refuse(f, events, c.kind, 'stunned');
        switch (c.kind) {
          case 'slash':
          case 'stab':
            {
              if (p.dodge) return refuse(f, events, c.kind, 'dodging');
              if (now < p.busyUntilMs) return refuse(f, events, c.kind, 'busy');
              var input = c.kind === 'slash' ? c.dir : 'C';
              var skill = matchSkill(f, input);
              if (skill) {
                endBlock(f, events, 'attack');
                fireSkill(f, skill, input, events);
                if (!f.winner) onPlayerStrike(f, input, guardedFor(f, input, skill.strike.ignoresGuardOnHitSide), events);
                if (!f.winner) checkStage(f, events);
                return;
              }
              var cost = COMBAT.staminaCost[c.kind];
              if (p.stamina < cost) return refuse(f, events, c.kind, 'noStamina');
              endBlock(f, events, 'attack');
              p.stamina -= cost;
              p.lastActionAtMs = now;
              p.busyUntilMs = now + p.strikeGapMs;
              p.combo.push({
                input: input,
                atMs: now
              });
              trimCombo(f);
              var intoGuard = guardedFor(f, input, false);
              strike(f, c.kind, input, 1, 0, false, null, events);
              if (!f.winner) onPlayerStrike(f, input, intoGuard, events);
              if (!f.winner) checkStage(f, events);
              return;
            }
          case 'blockStart':
            {
              if (p.dodge) return refuse(f, events, c.kind, 'dodging');
              if (p.stamina <= 0) return refuse(f, events, c.kind, 'noStamina');
              if (p.block && p.block.dir === c.dir) return; // already held there
              endBlock(f, events, 'changed');
              p.block = {
                dir: c.dir,
                sinceMs: now
              };
              p.lastActionAtMs = now;
              p.combo = [];
              events.push({
                type: 'blockStart',
                atMs: now,
                dir: c.dir
              });
              return;
            }
          case 'blockStop':
            {
              if (!p.block) return refuse(f, events, c.kind, 'notBlocking');
              p.lastActionAtMs = now;
              endBlock(f, events, 'released');
              return;
            }
          case 'dodge':
            {
              if (p.dodge) return refuse(f, events, c.kind, 'dodging');
              if (p.stamina < COMBAT.staminaCost.dodge) return refuse(f, events, c.kind, 'noStamina');
              endBlock(f, events, 'dodge');
              p.stamina -= COMBAT.staminaCost.dodge;
              p.lastActionAtMs = now;
              p.combo = [];
              p.dodge = {
                side: c.side,
                untilMs: now + COMBAT.dodgeMs
              };
              events.push({
                type: 'dodgeStart',
                atMs: now,
                side: c.side,
                untilMs: p.dodge.untilMs
              });
              return;
            }
        }
      }

      // ---------------- skills ----------------

      function longestCombo() {
        var n = 0;
        for (var _iterator4 = _createForOfIteratorHelperLoose(SKILLS), _step4; !(_step4 = _iterator4()).done;) {
          var s = _step4.value;
          if (s.combo.length > n) n = s.combo.length;
        }
        return n;
      }

      /** Keeps only the inputs that could still start a combo. */
      function trimCombo(f) {
        var keep = longestCombo();
        var c = f.player.combo;
        while (c.length > keep) c.shift();
      }
      function skillRank(f, s) {
        var r = f.player.skillRanks[s.id] || 0;
        return r > s.maxRank ? s.maxRank : r;
      }

      /** The skill this input would complete now, if unlocked, in time and affordable. */
      function matchSkill(f, input) {
        var p = f.player;
        var now = f.timeMs;
        for (var _iterator5 = _createForOfIteratorHelperLoose(SKILLS), _step5; !(_step5 = _iterator5()).done;) {
          var s = _step5.value;
          if (skillRank(f, s) <= 0) continue;
          var n = s.combo.length;
          if (p.combo.length < n - 1) continue;
          var prev = p.combo.slice(p.combo.length - (n - 1));
          var same = s.combo[n - 1] === input;
          for (var i = 0; same && i < n - 1; i++) same = prev[i].input === s.combo[i];
          if (!same) continue;
          var firstAt = n > 1 ? prev[0].atMs : now;
          if (now - firstAt > COMBAT.comboWindowMs) continue;
          if (p.stamina < s.staminaCost) continue;
          return s;
        }
        return null;
      }
      function fireSkill(f, s, input, events) {
        var p = f.player;
        var now = f.timeMs;
        var rank = skillRank(f, s);
        var k = s.strike;
        p.stamina -= s.staminaCost;
        p.lastActionAtMs = now;
        p.busyUntilMs = now + Math.max(p.strikeGapMs, s.recoveryMs);
        p.combo = [];
        events.push({
          type: 'skillFired',
          atMs: now,
          skillId: s.id,
          rank: rank
        });
        var mult = k.damageMult + k.damageMultPerRank * (rank - 1);
        var critBonus = k.critBonus + k.critBonusPerRank * (rank - 1);
        var landedOpen = false;
        for (var i = 0; i < k.hits && !f.winner; i++) {
          if (strike(f, k.attack, input, mult, critBonus, k.ignoresGuardOnHitSide, s.id, events)) landedOpen = true;
        }
        var stunMs = k.stunMs + k.stunMsPerRank * (rank - 1);
        if (!f.winner && stunMs > 0 && (landedOpen || !k.stunNeedsOpenHit)) stagger(f, stunMs, 'skill', events);
      }

      // ---------------- hits ----------------

      /** True if a strike on this input would hit a covered side right now. */
      function guardedFor(f, input, ignoreGuard) {
        return !ignoreGuard && f.monster.guard.indexOf(input) >= 0;
      }

      /** One player hit on the monster. Returns true if it landed on an open side. */
      function strike(f, attack, input, damageMult, critBonus, ignoreGuard, skillId, events) {
        var m = f.monster;
        var a = COMBAT.attack[attack];
        var covered = !ignoreGuard && m.guard.indexOf(input) >= 0;
        var base = a.damage * damageMult * f.tuning.playerDamageScale;
        var crit = false;
        var damage;
        if (covered) {
          damage = Math.round(base * COMBAT.coveredSideDamageFactor);
        } else {
          crit = nextRandom(f) < a.critChance + critBonus;
          damage = Math.round(crit ? base * COMBAT.critMultiplier : base);
        }
        m.hp = Math.max(0, m.hp - damage);
        events.push({
          type: 'strike',
          atMs: f.timeMs,
          attack: attack,
          input: input,
          damage: damage,
          crit: crit,
          blocked: covered,
          skillId: skillId
        });
        if (m.hp <= 0) finish(f, 'player', events);
        return !covered;
      }

      /** Monster staggered (or stunned): no attack, guard open, until now + ms. */
      function stagger(f, ms, reason, events) {
        var m = f.monster;
        var now = f.timeMs;
        if (m.windup) {
          events.push({
            type: 'windupCancelled',
            atMs: now,
            dir: m.windup.dir
          });
          m.windup = null;
        }
        var until = m.phase === 'staggered' && m.phaseUntilMs > now + ms ? m.phaseUntilMs : now + ms;
        m.phase = 'staggered';
        m.phaseUntilMs = until;
        events.push({
          type: 'staggerStart',
          atMs: now,
          untilMs: until,
          reason: reason
        });
        if (m.guard.length > 0) {
          m.guard = [];
          events.push({
            type: 'guardChange',
            atMs: now,
            guard: [],
            reason: 'stagger'
          });
        }
      }

      /** The monster's wound-up attack lands now. */
      function resolveMonsterHit(f, events) {
        var m = f.monster;
        var p = f.player;
        var now = f.timeMs;
        var w = m.windup;
        if (!w) return;
        var attack = attackById(currentStage(f), w.attackId);
        var hitDamage = Math.round(attack.damage * f.tuning.monsterDamageScale);
        m.windup = null;
        m.phase = 'recover';
        restoreGuardAfterAttack(f, w.attackId, events);
        var hit = function hit(guardIgnored) {
          p.hp = Math.max(0, p.hp - hitDamage);
          events.push({
            type: 'monsterHit',
            atMs: now,
            dir: w.dir,
            damage: hitDamage,
            kind: w.kind,
            guardIgnored: guardIgnored
          });
        };
        var blockedHere = !!p.block && p.block.dir === w.dir;
        if (p.dodge) {
          if (w.kind === 'parryOnly') hit(true);else events.push({
            type: 'dodged',
            atMs: now,
            dir: w.dir
          });
        } else if (blockedHere && w.kind === 'unblockable') {
          hit(true);
        } else if (blockedHere && now - p.block.sinceMs <= f.tuning.parryWindowMs) {
          events.push({
            type: 'parried',
            atMs: now,
            dir: w.dir
          });
          stagger(f, Math.round(f.tuning.parryStaggerMs * currentStage(f).staggerScale), 'parry', events);
          return;
        } else if (blockedHere) {
          var cost = Math.round(f.tuning.blockStaminaCost * (attack.blockCostScale === undefined ? 1 : attack.blockCostScale));
          if (w.kind === 'parryOnly' || p.stamina < cost) {
            var damage = Math.round(hitDamage * COMBAT.guardBreak.damageFactor);
            p.hp = Math.max(0, p.hp - damage);
            p.stamina = 0;
            p.stunUntilMs = now + COMBAT.guardBreak.stunMs;
            endBlock(f, events, 'noStamina');
            events.push({
              type: 'guardBreak',
              atMs: now,
              dir: w.dir,
              damage: damage,
              untilMs: p.stunUntilMs
            });
          } else {
            p.stamina -= cost;
            var _damage = Math.round(hitDamage * COMBAT.blockedHitDamageFactor);
            p.hp = Math.max(0, p.hp - _damage);
            events.push({
              type: 'blocked',
              atMs: now,
              dir: w.dir,
              damage: _damage,
              staminaCost: cost
            });
            if (p.stamina <= 0) endBlock(f, events, 'noStamina');
          }
        } else {
          hit(false);
        }
        if (p.hp <= 0) {
          finish(f, 'monster', events);
          return;
        }
        afterAttack(f, w.attackId, events);
      }
      function finish(f, winner, events) {
        if (f.winner) return;
        f.winner = winner;
        var loser = winner === 'player' ? 'monster' : 'player';
        if (f.monster.windup) f.monster.windup = null;
        events.push({
          type: 'death',
          atMs: f.timeMs,
          who: loser
        });
        events.push({
          type: 'fightOver',
          atMs: f.timeMs,
          winner: winner
        });
      }

      // ---------------- time ----------------

      function nextTimerMs(f) {
        var t = f.monster.phaseUntilMs;
        var w = f.monster.windup;
        if (w && w.feintAtMs !== null && w.feintAtMs < t) t = w.feintAtMs;
        if (f.player.dodge && f.player.dodge.untilMs < t) t = f.player.dodge.untilMs;
        if (f.player.stunUntilMs > 0 && f.player.stunUntilMs < t) t = f.player.stunUntilMs;
        return t;
      }

      /** Everything due at f.timeMs. A hit landing exactly when a dodge ends still misses. */
      function fireTimers(f, events) {
        var now = f.timeMs;
        var m = f.monster;
        if (m.windup && m.windup.feintAtMs !== null && m.windup.feintAtMs <= now) feintSwitch(f, events);
        if (m.phaseUntilMs <= now) {
          switch (m.phase) {
            case 'recover':
              gapMiddle(f, events);
              break;
            case 'idle':
              gapEnd(f, events);
              break;
            case 'windup':
              resolveMonsterHit(f, events);
              break;
            case 'staggered':
              {
                var st = currentStage(f);
                m.guard = st.guardSets[m.guardSetIndex].slice();
                events.push({
                  type: 'staggerEnd',
                  atMs: now
                });
                events.push({
                  type: 'guardChange',
                  atMs: now,
                  guard: m.guard.slice(),
                  reason: 'stagger'
                });
                startGap(f);
                break;
              }
          }
        }
        var p = f.player;
        if (!f.winner && p.dodge && p.dodge.untilMs <= now) {
          p.dodge = null;
          events.push({
            type: 'dodgeEnd',
            atMs: now
          });
        }
        if (!f.winner && p.stunUntilMs > 0 && p.stunUntilMs <= now) {
          p.stunUntilMs = 0;
          events.push({
            type: 'guardBreakEnd',
            atMs: now
          });
        }
      }

      /** Stamina regen from f.timeMs to t: normal rate, rested rate after restAfterMs without acting (not while blocking). */
      function regenStamina(f, t) {
        var p = f.player;
        var r = COMBAT.staminaRegen;
        var scale = f.tuning.staminaRegenScale;
        var from = f.timeMs;
        if (t <= from || p.stamina >= p.maxStamina) return;
        if (p.block) {
          p.stamina += (t - from) * r.whileBlockingPerSec * scale / 1000;
          if (p.stamina > p.maxStamina) p.stamina = p.maxStamina;
          return;
        }
        var restAt = p.lastActionAtMs + r.restAfterMs;
        if (from < restAt) {
          var until = t < restAt ? t : restAt;
          p.stamina += (until - from) * r.perSec * scale / 1000;
          from = until;
        }
        if (from < t) p.stamina += (t - from) * r.restedPerSec * scale / 1000;
        if (p.stamina > p.maxStamina) p.stamina = p.maxStamina;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/config.ts", ['cc', './monsters.ts'], function (exports) {
  var cclegacy, MONSTER_ORDER;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MONSTER_ORDER = module.MONSTER_ORDER;
    }],
    execute: function () {
      cclegacy._RF.push({}, "6964coeOYJKPonOSnDPvL9f", "config", undefined);
      var FIGHT_INPUT = exports('FIGHT_INPUT', {
        /** A finger that moves this far (before it became a block) is a swipe = slash. Fired while moving. */
        swipeMinDist: 70,
        /** A finger that stays within holdMaxMove for holdMs, outside the centre circle, starts a block. */
        holdMs: 100,
        holdMaxMove: 30,
        /** A tap: lifted within tapMaxMs, moved less than tapMaxMove, inside the centre circle = stab. */
        tapMaxMs: 350,
        tapMaxMove: 30,
        /** Radius of the centre circle around the monster (stab zone; no block starts inside it). */
        centreRadius: 120,
        /** A swipe that starts in a strip this wide at the left or right screen edge can be a dodge... */
        edgeWidth: 110,
        /** ...when it travels dodgeMinDist within dodgeMaxMs and is mostly sideways (|dx| >= ratio x |dy|). */
        dodgeMinDist: 60,
        dodgeMaxMs: 250,
        dodgeHorizontalRatio: 1.5
      });
      var FIGHT_LAYOUT = exports('FIGHT_LAYOUT', {
        halfW: 375,
        halfH: 667,
        /** Centre of the monster = centre of the 8 directions for holds and the stab zone. */
        monsterX: 0,
        monsterY: 230,
        /** Distance of the 8 guard markers from the monster centre, and their size. */
        ringRadius: 205,
        markerRadius: 30,
        bodyRadius: 88,
        monsterBarY: 590,
        /** Width the monster's name may take, centred (between the Tune button and the speed row). */
        nameMaxWidth: 280,
        eventsY: -70,
        comboY: -215,
        hintY: -330,
        statusY: -455,
        playerHpY: -530,
        playerStaminaY: -585,
        barWidth: 560,
        /** Frames longer than this are cut to it (a frozen tab must not swallow a whole wind-up). */
        maxFrameMs: 250,
        /** How long the controls hint stays, and how long it fades. */
        hintMs: 7000,
        hintFadeMs: 1000
      });

      /**
       * Game speed: the fight clock runs at speed x real time; gestures stay in real time. Owner, 2026-12-08:
       * "can you do 0.25x, 0.5x speed?". The default 0.5 is an agent's choice (he found 1x too hard).
       */
      var FIGHT_SPEED = exports('FIGHT_SPEED', {
        choices: [0.25, 0.5, 1],
        labels: ['0.25x', '0.5x', '1x'],
        "default": 0.5,
        /** The row of speed buttons in the top-right corner: right edge, centre height, button size, gap. */
        rowRightX: 368,
        rowY: 636,
        buttonW: 70,
        buttonH: 48,
        gap: 6
      });

      /** Monsters the end screen offers, in floor order (all ten for now; a floor map comes later). */
      var FIGHT_MONSTERS = exports('FIGHT_MONSTERS', MONSTER_ORDER);

      /** End screen: result, the monster's how-to text, and the monster grid (design pixels). */
      var FIGHT_PICKER = exports('FIGHT_PICKER', {
        titleY: 520,
        againY: 410,
        infoY: 235,
        infoFont: 20,
        /** Characters per line of the monster's description. */
        infoChars: 58,
        pickTitleY: 75,
        firstRowY: 10,
        columns: 2,
        buttonW: 330,
        buttonH: 70,
        gapX: 20,
        gapY: 14
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/config2.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ff1d9mlrK1A2be1fItKAyIh", "config", undefined); // The tune panel's sliders and layout. Ranges and steps are an agent's choices (see
      // games/karaya/docs/components/tune/USE.md). Defaults are not here: they come from the data they tune
      // (core DEFAULT_TUNING, FIGHT_SPEED.default, FIGHT_INPUT), so the panel can never disagree with the game.
      /** Where the slider's value goes: the fight core (new fight), or the fight page (at once). */
      var TUNE_SLIDERS = exports('TUNE_SLIDERS', [{
        key: 'gameSpeed',
        name: 'Game speed',
        target: 'page',
        min: 0.1,
        max: 2,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'monsterWindupScale',
        name: 'Monster wind-up (tell) time',
        target: 'core',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'monsterHoldMs',
        name: 'Monster pose hold (tell)',
        target: 'core',
        min: 50,
        max: 1500,
        step: 10,
        unit: 'ms'
      }, {
        key: 'monsterStrikeMs',
        name: 'Monster strike',
        target: 'core',
        min: 50,
        max: 800,
        step: 10,
        unit: 'ms'
      }, {
        key: 'monsterGapScale',
        name: 'Monster gap between strikes',
        target: 'core',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'playerStrikeGapMs',
        name: 'Your gap between strikes',
        target: 'core',
        min: 100,
        max: 1500,
        step: 10,
        unit: 'ms'
      }, {
        key: 'parryWindowMs',
        name: 'Parry window',
        target: 'core',
        min: 50,
        max: 1000,
        step: 10,
        unit: 'ms'
      }, {
        key: 'blockStaminaCost',
        name: 'Block stamina cost per hit',
        target: 'core',
        min: 0,
        max: 40,
        step: 1,
        unit: ''
      }, {
        key: 'playerDamageScale',
        name: 'Your damage',
        target: 'core',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'monsterDamageScale',
        name: 'Monster damage',
        target: 'core',
        min: 0,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'parryStaggerMs',
        name: 'Monster stagger after a parry',
        target: 'core',
        min: 200,
        max: 4000,
        step: 100,
        unit: 'ms'
      }, {
        key: 'staminaRegenScale',
        name: 'Stamina regen',
        target: 'core',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'swipeMinDist',
        name: 'Swipe length for a slash',
        target: 'page',
        min: 20,
        max: 200,
        step: 5,
        unit: 'px'
      }, {
        key: 'holdMs',
        name: 'Hold time for a block',
        target: 'page',
        min: 0,
        max: 400,
        step: 10,
        unit: 'ms'
      }]);

      /** The device storage key (JSON of changed values). */
      var TUNE_STORAGE_KEY = exports('TUNE_STORAGE_KEY', 'karaya.tune.v1');

      /** Layout in design pixels (screen 750 x 1334, origin at the centre, y up). */
      var TUNE_LAYOUT = exports('TUNE_LAYOUT', {
        /** The "Tune" button on the fight page, top-left corner. */
        buttonX: -305,
        buttonY: 636,
        buttonW: 116,
        buttonH: 48,
        titleY: 615,
        /** First slider row (its name line), and the distance between rows. */
        firstRowY: 556,
        rowGap: 58,
        /** The track sits this far under the row's name line; touches within trackHitH/2 of it grab the slider. */
        trackDy: 30,
        trackHalfW: 290,
        trackHitH: 52,
        knobRadius: 17,
        /** The change list: top line and line height (font 19). */
        changesTopY: -282,
        changesLineH: 24,
        /** Bottom buttons: Reset all, Copy, Close. */
        buttonsY: -590,
        bottomButtonW: 210,
        bottomButtonH: 80,
        bottomButtonGap: 20,
        /** How long "Copied" / "Copy not available" stays. */
        noticeMs: 2500
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/fight-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './combat2.ts', './combat.ts', './monsters.ts', './skills.ts', './config.ts', './frame.ts', './gestures.ts', './tune-panel.ts', './whats-new.ts', './tune-store.ts', './tune-values.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, Node, Layers, UITransform, input, Input, Graphics, makeLabel, createFight, COMBAT, MONSTERS, SKILLS, FIGHT_LAYOUT, FIGHT_SPEED, FIGHT_MONSTERS, FIGHT_INPUT, FIGHT_PICKER, speedButtonRect, runFightFrame, speedButtonAt, Gestures, dirVector, TunePanel, WhatsNew, setTuneValue, tuneValues, coreChanged, coreTuning;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      input = module.input;
      Input = module.Input;
      Graphics = module.Graphics;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      createFight = module.createFight;
    }, function (module) {
      COMBAT = module.COMBAT;
    }, function (module) {
      MONSTERS = module.MONSTERS;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_SPEED = module.FIGHT_SPEED;
      FIGHT_MONSTERS = module.FIGHT_MONSTERS;
      FIGHT_INPUT = module.FIGHT_INPUT;
      FIGHT_PICKER = module.FIGHT_PICKER;
    }, function (module) {
      speedButtonRect = module.speedButtonRect;
      runFightFrame = module.runFightFrame;
      speedButtonAt = module.speedButtonAt;
    }, function (module) {
      Gestures = module.Gestures;
      dirVector = module.dirVector;
    }, function (module) {
      TunePanel = module.TunePanel;
    }, function (module) {
      WhatsNew = module.WhatsNew;
    }, function (module) {
      setTuneValue = module.setTuneValue;
      tuneValues = module.tuneValues;
    }, function (module) {
      coreChanged = module.coreChanged;
      coreTuning = module.coreTuning;
    }],
    execute: function () {
      cclegacy._RF.push({}, "b8aefOA/D9OG5NKsVJASLM1", "fight-page", undefined);

      /** Gesture thresholds with the tuned swipe length and hold time on top. */
      function tunedInput() {
        var v = tuneValues();
        return _extends({}, FIGHT_INPUT, {
          swipeMinDist: v.swipeMinDist,
          holdMs: v.holdMs
        });
      }
      var ARROW = {
        N: '↑',
        NE: '↗',
        E: '→',
        SE: '↘',
        S: '↓',
        SW: '↙',
        W: '←',
        NW: '↖',
        C: '●'
      };
      var DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var C_TEXT = rgba(235, 235, 240);
      var C_DIM = rgba(140, 140, 155);
      var C_GOLD = rgba(255, 215, 70);
      var C_RED = rgba(255, 90, 80);
      var C_CYAN = rgba(90, 220, 255);
      var C_PURPLE = rgba(185, 90, 255);
      var C_ORANGE = rgba(255, 160, 60);

      /** Wind-up colours per tell kind: normal red, unblockable purple (dodge it), parry-only white (parry it). */
      var TELL = {
        normal: {
          line: rgba(255, 80, 60),
          disc: rgba(90, 20, 20),
          fill: rgba(255, 70, 50),
          rim: rgba(255, 140, 120),
          word: 'PARRY',
          wordColor: rgba(40, 30, 0)
        },
        unblockable: {
          line: C_PURPLE,
          disc: rgba(55, 15, 90),
          fill: rgba(170, 70, 255),
          rim: rgba(225, 180, 255),
          word: 'DODGE',
          wordColor: rgba(255, 255, 255)
        },
        parryOnly: {
          line: rgba(255, 250, 225),
          disc: rgba(90, 85, 60),
          fill: rgba(255, 250, 225),
          rim: rgba(255, 215, 70),
          word: 'PARRY!',
          wordColor: rgba(40, 30, 0)
        }
      };

      /** Splits text into lines of at most `max` characters (labels here have no width limit). */
      function wrap(text, max) {
        var out = [];
        var line = '';
        for (var _iterator = _createForOfIteratorHelperLoose(text.split(' ')), _step; !(_step = _iterator()).done;) {
          var w = _step.value;
          if (line && line.length + 1 + w.length > max) {
            out.push(line);
            line = w;
          } else line = line ? line + ' ' + w : w;
        }
        if (line) out.push(line);
        return out.join('\n');
      }
      var FightPage = exports('FightPage', /*#__PURE__*/function () {
        function FightPage(monsterId) {
          if (monsterId === void 0) {
            monsterId = FIGHT_MONSTERS[0];
          }
          this.root = void 0;
          this.g = void 0;
          // arena: monster, guard, wind-up, bars
          this.overlayG = void 0;
          // end screen, drawn above the labels
          this.overlay = void 0;
          this.fight = void 0;
          this.gestures = new Gestures(tunedInput(), FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY, FIGHT_LAYOUT.halfW);
          /** The tune panel (pages/tune): while it is open the fight is paused and every touch goes to it. */
          this.tune = void 0;
          /** Build stamp + What's new (pages/common): while its panel is open the fight is paused too. */
          this.news = void 0;
          this.pending = [];
          /** Every step() call of the current fight, to replay it with replayFight({ seed, monsterId }, log). */
          this.log = [];
          /** Page clock (real time since the page opened), for gestures and animations. Not the fight clock. */
          this.clockMs = 0;
          this.fightStartedAtClockMs = 0;
          this.flash = null;
          this.popups = [];
          this.eventLines = [];
          this.monsterName = void 0;
          this.monsterHpText = void 0;
          this.monsterState = void 0;
          this.parryText = void 0;
          this.eventLabels = [];
          this.comboLabel = void 0;
          this.skillsLabel = void 0;
          this.hintLabel = void 0;
          this.statusLabel = void 0;
          this.hpText = void 0;
          this.staminaText = void 0;
          this.resultTitle = void 0;
          this.resultInfo = void 0;
          /** A feint's first side, drawn fading for a moment after the pose switched (page clock). */
          this.feintGhost = null;
          /** Fight time the boss's current stage began (for its roar text). */
          this.stageAtMs = 0;
          this.buttons = [];
          this.speedLabels = [];
          /** Touches that went down on a speed button: never passed to the gestures (no swipe, tap or block). */
          this.speedTouches = {};
          this.monsterId = monsterId;
        }
        var _proto = FightPage.prototype;
        _proto.enter = function enter(root) {
          var _this = this;
          this.root = root;
          this.g = this.addGraphics(root);
          this.monsterName = makeLabel(root, '', 34, 0, FIGHT_LAYOUT.monsterBarY + 44, C_TEXT);
          this.monsterHpText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.monsterBarY, C_TEXT);
          this.monsterState = makeLabel(root, '', 26, FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY + 135, C_GOLD);
          this.parryText = makeLabel(root, 'PARRY', 20, 0, 0, rgba(40, 30, 0));
          for (var i = 0; i < 3; i++) this.eventLabels.push(makeLabel(root, '', i === 0 ? 42 : 28, 0, FIGHT_LAYOUT.eventsY - (i === 0 ? 0 : 20 + i * 34), C_TEXT));
          this.comboLabel = makeLabel(root, '', 48, 0, FIGHT_LAYOUT.comboY, C_TEXT);
          this.skillsLabel = makeLabel(root, SKILLS.map(function (s) {
            return s.name + ' ' + s.combo.map(function (i) {
              return ARROW[i];
            }).join('');
          }).join('   '), 20, 0, FIGHT_LAYOUT.comboY - 46, C_DIM);
          this.hintLabel = makeLabel(root, 'Swipe = slash   ·   Tap the monster = stab\nHold on a side = block (as it strikes = parry)\nQuick sideways flick at a screen edge = dodge\nPurple = only a dodge works · White = only a parry', 24, 0, FIGHT_LAYOUT.hintY, C_TEXT);
          this.statusLabel = makeLabel(root, '', 28, 0, FIGHT_LAYOUT.statusY, C_CYAN);
          this.hpText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.playerHpY, C_TEXT);
          this.staminaText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.playerStaminaY, C_TEXT);
          FIGHT_SPEED.labels.forEach(function (text, i) {
            var r = speedButtonRect(i);
            _this.speedLabels.push(makeLabel(root, text, 24, r.x, r.y, C_TEXT));
          });
          this.overlay = new Node('overlay');
          this.overlay.layer = Layers.Enum.UI_2D;
          this.overlay.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          root.addChild(this.overlay);
          this.overlayG = this.addGraphics(this.overlay);
          var P = FIGHT_PICKER;
          this.resultTitle = makeLabel(this.overlay, '', 70, 0, P.titleY, C_TEXT);
          this.buttons.push(this.makeButton(0, P.againY, 380, 90, 'Fight again', function () {
            return _this.startFight(_this.monsterId);
          }));
          this.resultInfo = makeLabel(this.overlay, '', P.infoFont, 0, P.infoY, C_DIM);
          makeLabel(this.overlay, 'or pick a monster (floor 1 to 10):', 26, 0, P.pickTitleY, C_DIM);
          FIGHT_MONSTERS.forEach(function (id, i) {
            var col = i % P.columns,
              row = Math.floor(i / P.columns);
            var x = (col - (P.columns - 1) / 2) * (P.buttonW + P.gapX);
            var y = P.firstRowY - row * (P.buttonH + P.gapY);
            var b = _this.makeButton(x, y, P.buttonW, P.buttonH, MONSTERS[id].floor + '. ' + MONSTERS[id].name, function () {
              return _this.startFight(id);
            });
            b.monsterId = id;
            _this.buttons.push(b);
          });
          // Above the end screen, so the stamp, What's new and Tune also work after a fight.
          this.news = new WhatsNew(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH);
          this.tune = new TunePanel(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH, function (was) {
            return _this.onTuneClosed(was);
          });
          input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
          input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
          input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
          // Debug handle for the browser build (inspect fight / log from the console). Never read by game code.
          globalThis.karayaFightPage = this;
          this.startFight(this.monsterId);
        };
        _proto.exit = function exit() {
          input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
          input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
          input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
          input.off(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
          if (globalThis.karayaFightPage === this) globalThis.karayaFightPage = null;
        }

        /** The current fight (read-only use: drawing, debugging). */;
        /** Any speed in the tune slider's range (snapped to its step); saved on the device. */
        _proto.setSpeed = function setSpeed(speed) {
          setTuneValue('gameSpeed', speed);
        }

        /** Opens the tune panel: the fight pauses, a held block is let go (sent when the fight resumes). */;
        _proto.openTune = function openTune() {
          if (this.tune.isOpen) return;
          this.letGoForPanel();
          this.tune.open();
        }

        /** Opens the What's new panel: the fight pauses, a held block is let go (sent when the fight resumes). */;
        _proto.openNews = function openNews() {
          if (this.news.isOpen) return;
          this.letGoForPanel();
          this.news.open();
        };
        _proto.letGoForPanel = function letGoForPanel() {
          this.gestures.reset();
          if (this.fight.player.block) this.pending.push({
            kind: 'blockStop'
          });
        }

        /** The panel closed: new swipe and hold thresholds at once; changed fight rules start a new fight. */;
        _proto.onTuneClosed = function onTuneClosed(openedWith) {
          this.gestures = new Gestures(tunedInput(), FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY, FIGHT_LAYOUT.halfW);
          if (!this.fight.winner && coreChanged(openedWith, tuneValues())) this.startFight(this.monsterId);
        };
        _proto.startFight = function startFight(monsterId) {
          this.monsterId = monsterId;
          this.gestures.reset();
          this.speedTouches = {};
          this.pending = [];
          this.log = [];
          this.fight = createFight({
            seed: Math.floor(Math.random() * 0x7fffffff),
            monsterId: monsterId,
            tuning: coreTuning(tuneValues())
          });
          this.eventLines = [];
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.popups), _step2; !(_step2 = _iterator2()).done;) {
            var p = _step2.value;
            p.label.node.destroy();
          }
          this.popups = [];
          this.flash = null;
          this.feintGhost = null;
          this.overlay.active = false;
          this.setMonsterName(MONSTERS[monsterId].name);
          this.fightStartedAtClockMs = this.clockMs;
        };
        _proto.update = function update(dt) {
          // Holds are judged on the page clock of the frame START, the moment step() applies the commands
          // (see frame.ts); only the fight clock is scaled by the speed.
          this.tune.update(dt * 1000);
          if (!this.fight.winner && !this.tune.isOpen && !this.news.isOpen) {
            var events = runFightFrame(this.fight, this.gestures, this.pending, this.log, this.clockMs, dt * 1000, tuneValues().gameSpeed, FIGHT_LAYOUT.maxFrameMs);
            for (var _iterator3 = _createForOfIteratorHelperLoose(events), _step3; !(_step3 = _iterator3()).done;) {
              var e = _step3.value;
              this.onEvent(e);
            }
          }
          this.clockMs += dt * 1000;
          this.draw(dt * 1000);
        }

        // ---------------- input ----------------
        ;

        _proto.touchId = function touchId(e) {
          return e.getID() || 0;
        };
        _proto.toScreen = function toScreen(e) {
          var p = e.getUILocation();
          return {
            x: p.x - FIGHT_LAYOUT.halfW,
            y: p.y - FIGHT_LAYOUT.halfH
          };
        };
        _proto.onTouchStart = function onTouchStart(e) {
          var p = this.toScreen(e);
          var id = this.touchId(e);
          if (this.tune.isOpen) {
            this.tune.down(id, p.x, p.y);
            return;
          }
          if (this.news.isOpen) {
            this.news.down(id, p.x, p.y);
            return;
          }
          if (this.tune.buttonAt(p.x, p.y)) {
            this.openTune();
            return;
          }
          if (this.news.buttonAt(p.x, p.y)) {
            this.openNews();
            return;
          }
          if (this.fight.winner) return;
          var speedIndex = speedButtonAt(p.x, p.y);
          if (speedIndex >= 0) {
            // A press on the speed row only changes the speed; the gestures never see this finger.
            this.speedTouches[id] = true;
            this.setSpeed(FIGHT_SPEED.choices[speedIndex]);
            return;
          }
          this.queue(this.gestures.down(id, p.x, p.y, this.clockMs));
        };
        _proto.onTouchMove = function onTouchMove(e) {
          if (this.tune.isOpen) {
            var q = this.toScreen(e);
            this.tune.move(this.touchId(e), q.x, q.y);
            return;
          }
          if (this.news.isOpen) return;
          if (this.fight.winner || this.speedTouches[this.touchId(e)]) return;
          var p = this.toScreen(e);
          this.queue(this.gestures.move(this.touchId(e), p.x, p.y, this.clockMs));
        };
        _proto.onTouchEnd = function onTouchEnd(e) {
          var p = this.toScreen(e);
          var id = this.touchId(e);
          if (this.tune.isOpen) {
            this.tune.up(id, p.x, p.y);
            return;
          }
          if (this.news.isOpen) {
            this.news.up(id, p.x, p.y);
            return;
          }
          if (this.speedTouches[id]) {
            delete this.speedTouches[id];
            return;
          }
          if (this.fight.winner) {
            for (var _iterator4 = _createForOfIteratorHelperLoose(this.buttons), _step4; !(_step4 = _iterator4()).done;) {
              var b = _step4.value;
              if (Math.abs(p.x - b.x) <= b.w / 2 && Math.abs(p.y - b.y) <= b.h / 2) {
                b.action();
                return;
              }
            }
            return;
          }
          this.queue(this.gestures.up(this.touchId(e), p.x, p.y, this.clockMs));
        };
        _proto.queue = function queue(cs) {
          for (var _iterator5 = _createForOfIteratorHelperLoose(cs), _step5; !(_step5 = _iterator5()).done;) {
            var c = _step5.value;
            this.pending.push(c);
          }
        }

        // ---------------- events -> text, popups, flashes ----------------
        ;

        _proto.onEvent = function onEvent(e) {
          switch (e.type) {
            case 'strike':
              {
                var at = this.inputPos(e.input);
                var color = e.blocked ? C_DIM : e.crit ? C_GOLD : C_TEXT;
                this.popup(e.crit ? e.damage + '!' : String(e.damage), at.x, at.y + 20, color, e.crit ? 52 : 40);
                if (e.blocked && !e.skillId) this.say('Guarded', C_DIM);else if (e.crit && !e.skillId) this.say('Critical!', C_GOLD);
                break;
              }
            case 'skillFired':
              {
                var s = SKILLS.find(function (k) {
                  return k.id === e.skillId;
                });
                this.say((s ? s.name : e.skillId) + '!', C_GOLD);
                break;
              }
            case 'parried':
              this.say('Parried!', C_GOLD);
              this.flashScreen(C_GOLD);
              break;
            case 'blocked':
              this.say('Blocked  (-' + e.staminaCost + ' stamina)', C_CYAN);
              break;
            case 'dodged':
              this.say('Dodged', C_CYAN);
              break;
            case 'monsterHit':
              this.say(e.guardIgnored ? (e.kind === 'unblockable' ? "Can't block that  -" : 'Only a parry stops that  -') + e.damage : 'Hit  -' + e.damage, C_RED);
              this.popup('-' + e.damage, -200, FIGHT_LAYOUT.playerHpY + 50, C_RED, 44);
              this.flashScreen(C_RED);
              break;
            case 'refused':
              if (e.reason === 'noStamina') this.say('No stamina', C_RED);else if (e.reason === 'stunned') this.say('Stunned...', C_DIM);else if (e.reason === 'busy') this.say('Too fast', C_DIM);else if (e.reason === 'dodging') this.say('Dodging...', C_DIM);
              break;
            // notBlocking: a release after the core already ended the block; nothing to show
            case 'blockEnd':
              if (e.reason === 'noStamina' && this.fight.player.stunUntilMs === 0) this.say('Block dropped: no stamina', C_RED);
              break;
            case 'guardBreak':
              this.say('Guard broken!  -' + e.damage, C_RED);
              this.popup('-' + e.damage, -200, FIGHT_LAYOUT.playerHpY + 50, C_RED, 44);
              this.flashScreen(C_RED);
              break;
            case 'guardBreakEnd':
              this.say('Guard back', C_CYAN);
              break;
            case 'windupStart':
              if (e.riposte) this.say('Counter!', C_ORANGE);else if (e.kind === 'unblockable') this.say("Purple: can't be blocked, dodge!", C_PURPLE);else if (e.kind === 'parryOnly') this.say('White: only a parry stops it', rgba(255, 250, 225));
              break;
            case 'windupFeint':
              this.say('Feint!', C_ORANGE);
              this.feintGhost = {
                dir: e.from,
                untilMs: this.clockMs + 400
              };
              break;
            case 'guardChange':
              if (e.reason === 'read') this.say('It reads you: guard moved', C_DIM);
              break;
            case 'stageChange':
              this.stageAtMs = e.atMs;
              this.say(e.name + '!', C_RED);
              this.flashScreen(C_RED);
              this.setMonsterName(MONSTERS[this.monsterId].name + ' · ' + e.name);
              break;
            case 'staggerStart':
              this.say(e.reason === 'parry' ? 'Staggered! Strike now' : 'Stunned!', C_GOLD);
              break;
            case 'fightOver':
              this.showResult(e.winner === 'player');
              break;
          }
        }

        /** The name between the Tune button and the speed row: smaller type for long names so it never overlaps them. */;
        _proto.setMonsterName = function setMonsterName(text) {
          this.monsterName.string = text;
          this.monsterName.fontSize = Math.min(34, Math.floor(FIGHT_LAYOUT.nameMaxWidth / (0.56 * text.length)));
          this.monsterName.lineHeight = Math.round(this.monsterName.fontSize * 1.25);
        };
        _proto.say = function say(text, color) {
          this.eventLines.unshift({
            text: text,
            color: color
          });
          this.eventLines.length = Math.min(this.eventLines.length, 3);
        };
        _proto.popup = function popup(text, x, y, color, size) {
          var label = makeLabel(this.root, text, size, x, y, color);
          label.node.setSiblingIndex(this.overlay.getSiblingIndex()); // under the end screen
          this.popups.push({
            label: label,
            x: x,
            y: y,
            ageMs: 0,
            color: color
          });
        };
        _proto.flashScreen = function flashScreen(color) {
          this.flash = {
            color: color,
            untilMs: this.clockMs + 250
          };
        };
        _proto.showResult = function showResult(won) {
          this.gestures.reset();
          this.overlay.active = true;
          this.resultTitle.string = won ? 'You win' : 'You died';
          this.resultTitle.color = won ? C_GOLD : C_RED;
          var t = MONSTERS[this.monsterId];
          this.resultInfo.string = wrap(t.name + ' (floor ' + t.floor + '): ' + t.description.join(' '), FIGHT_PICKER.infoChars);
        }

        // ---------------- drawing ----------------
        ;

        _proto.draw = function draw(frameMs) {
          var f = this.fight;
          var g = this.g;
          g.clear();
          this.drawEdgeStrips(g);
          this.drawBar(g, 0, FIGHT_LAYOUT.monsterBarY, FIGHT_LAYOUT.barWidth, 30, f.monster.hp / f.monster.maxHp, rgba(200, 60, 60));
          this.monsterHpText.string = Math.ceil(f.monster.hp) + ' / ' + f.monster.maxHp;
          this.drawGuard(g, f);
          this.drawMonster(g, f);
          this.drawWindup(g, f);
          this.drawPlayerDefence(g, f);
          this.drawPlayer(g, f);
          this.drawTexts(f);
          this.drawSpeed(g);
          this.drawPopups(frameMs);
          if (this.flash && this.clockMs < this.flash.untilMs) {
            var a = Math.round(90 * (this.flash.untilMs - this.clockMs) / 250);
            g.fillColor = rgba(this.flash.color.r, this.flash.color.g, this.flash.color.b, a);
            g.rect(-FIGHT_LAYOUT.halfW, -FIGHT_LAYOUT.halfH, FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
            g.fill();
          }
          if (this.overlay.active) this.drawOverlay();
        };
        _proto.drawEdgeStrips = function drawEdgeStrips(g) {
          var w = FIGHT_INPUT.edgeWidth;
          g.fillColor = rgba(255, 255, 255, 10);
          g.rect(-FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.statusY + 30, w, 900);
          g.fill();
          g.rect(FIGHT_LAYOUT.halfW - w, FIGHT_LAYOUT.statusY + 30, w, 900);
          g.fill();
        };
        _proto.drawBar = function drawBar(g, cx, cy, w, h, frac, color) {
          var x = cx - w / 2,
            y = cy - h / 2;
          g.fillColor = rgba(45, 45, 58);
          g.roundRect(x, y, w, h, 6);
          g.fill();
          var fw = Math.max(0, Math.min(1, frac)) * w;
          if (fw > 0) {
            g.fillColor = color;
            g.roundRect(x, y, fw, h, 6);
            g.fill();
          }
        }

        /** Position of an input around the monster: the 8 markers, or the centre for 'C'. */;
        _proto.inputPos = function inputPos(i) {
          if (i === 'C') return {
            x: FIGHT_LAYOUT.monsterX,
            y: FIGHT_LAYOUT.monsterY
          };
          var v = dirVector(i);
          return {
            x: FIGHT_LAYOUT.monsterX + v.x * FIGHT_LAYOUT.ringRadius,
            y: FIGHT_LAYOUT.monsterY + v.y * FIGHT_LAYOUT.ringRadius
          };
        };
        _proto.drawGuard = function drawGuard(g, f) {
          var guard = f.monster.guard;
          for (var _i = 0, _DIRS = DIRS; _i < _DIRS.length; _i++) {
            var d = _DIRS[_i];
            var p = this.inputPos(d);
            var covered = guard.indexOf(d) >= 0;
            g.lineWidth = covered ? 5 : 3;
            g.fillColor = covered ? rgba(70, 150, 255) : rgba(38, 38, 50);
            g.strokeColor = covered ? rgba(220, 240, 255) : rgba(90, 90, 110);
            g.circle(p.x, p.y, FIGHT_LAYOUT.markerRadius);
            g.fill();
            g.stroke();
          }
          // Centre guard: a ring around the body.
          var c = guard.indexOf('C') >= 0;
          g.lineWidth = c ? 9 : 3;
          g.strokeColor = c ? rgba(110, 180, 255) : rgba(80, 80, 100);
          g.circle(FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY, FIGHT_LAYOUT.bodyRadius + 14);
          g.stroke();
        };
        _proto.drawMonster = function drawMonster(g, f) {
          var m = f.monster;
          var type = MONSTERS[m.typeId];
          var stag = m.phase === 'staggered';
          var wob = stag ? Math.sin(this.clockMs / 40) * 7 : 0;
          var x = FIGHT_LAYOUT.monsterX + wob,
            y = FIGHT_LAYOUT.monsterY,
            r = FIGHT_LAYOUT.bodyRadius;
          var _type$looks$color = type.looks.color,
            cr = _type$looks$color[0],
            cg = _type$looks$color[1],
            cb = _type$looks$color[2];
          // A boss in a later stage turns redder.
          var body = stag ? rgba(150, 110, 190) : m.stage > 0 ? rgba(Math.min(255, cr + 90), Math.max(0, cg - 30), Math.max(0, cb - 30)) : rgba(cr, cg, cb);
          g.fillColor = body;
          var tri = function tri(ax, ay, bx, by, qx, qy) {
            g.moveTo(ax, ay);
            g.lineTo(bx, by);
            g.lineTo(qx, qy);
            g.close();
            g.fill();
          };
          switch (type.looks.shape) {
            case 'golem':
              g.roundRect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, 22);
              g.fill();
              g.roundRect(x - r * 0.55, y + r * 0.55, r * 1.1, r * 0.45, 10);
              g.fill();
              break;
            case 'goblin':
              g.circle(x, y, r * 0.8);
              g.fill();
              tri(x - r * 0.7, y + r * 0.2, x - r * 1.05, y + r * 0.75, x - r * 0.35, y + r * 0.55);
              tri(x + r * 0.7, y + r * 0.2, x + r * 1.05, y + r * 0.75, x + r * 0.35, y + r * 0.55);
              break;
            case 'bat':
              g.circle(x, y, r * 0.5);
              g.fill();
              tri(x - r * 0.4, y + r * 0.2, x - r * 1.15, y + r * 0.5, x - r * 0.9, y - r * 0.35);
              tri(x + r * 0.4, y + r * 0.2, x + r * 1.15, y + r * 0.5, x + r * 0.9, y - r * 0.35);
              tri(x - r * 0.35, y + r * 0.35, x - r * 0.25, y + r * 0.75, x - r * 0.05, y + r * 0.45);
              tri(x + r * 0.35, y + r * 0.35, x + r * 0.25, y + r * 0.75, x + r * 0.05, y + r * 0.45);
              break;
            case 'toad':
              g.ellipse(x, y - r * 0.15, r * 1.0, r * 0.7);
              g.fill();
              g.circle(x - r * 0.45, y + r * 0.45, r * 0.3);
              g.fill();
              g.circle(x + r * 0.45, y + r * 0.45, r * 0.3);
              g.fill();
              break;
            case 'spider':
              g.strokeColor = body;
              g.lineWidth = 7;
              for (var _i2 = 0, _arr = [-1, 1]; _i2 < _arr.length; _i2++) {
                var sx = _arr[_i2];
                for (var _k = 0; _k < 4; _k++) {
                  var ly = y + r * (0.35 - _k * 0.3);
                  g.moveTo(x + sx * r * 0.3, ly);
                  g.lineTo(x + sx * r * 0.95, ly + r * 0.25);
                  g.lineTo(x + sx * r * 1.15, ly - r * 0.2);
                }
              }
              g.stroke();
              g.circle(x, y, r * 0.55);
              g.fill();
              break;
            case 'knight':
              g.roundRect(x - r * 0.6, y - r * 0.85, r * 1.2, r * 1.3, 18);
              g.fill();
              g.roundRect(x - r * 0.45, y + r * 0.35, r * 0.9, r * 0.6, 12);
              g.fill();
              g.fillColor = rgba(30, 30, 40);
              g.rect(x - r * 0.35, y + r * 0.52, r * 0.7, r * 0.1);
              g.fill();
              g.fillColor = body;
              break;
            case 'serpent':
              g.ellipse(x, y - r * 0.55, r * 0.9, r * 0.3);
              g.fill();
              g.ellipse(x + r * 0.2, y - r * 0.1, r * 0.6, r * 0.28);
              g.fill();
              g.ellipse(x, y + r * 0.35, r * 0.55, r * 0.42);
              g.fill();
              break;
            case 'wraith':
              g.circle(x, y + r * 0.2, r * 0.6);
              g.fill();
              tri(x - r * 0.6, y + r * 0.1, x + r * 0.6, y + r * 0.1, x, y - r * 1.0);
              tri(x - r * 0.6, y + r * 0.1, x - r * 0.9, y - r * 0.8, x - r * 0.2, y - r * 0.3);
              tri(x + r * 0.6, y + r * 0.1, x + r * 0.9, y - r * 0.8, x + r * 0.2, y - r * 0.3);
              break;
            case 'warden':
              g.roundRect(x - r * 0.75, y - r * 0.9, r * 1.5, r * 1.4, 20);
              g.fill();
              g.circle(x, y + r * 0.55, r * 0.42);
              g.fill();
              tri(x - r * 0.4, y + r * 0.85, x - r * 0.15, y + r * 1.2, x - r * 0.05, y + r * 0.85);
              tri(x + r * 0.4, y + r * 0.85, x + r * 0.15, y + r * 1.2, x + r * 0.05, y + r * 0.85);
              g.strokeColor = rgba(200, 190, 150);
              g.lineWidth = 8;
              g.moveTo(x + r * 0.95, y - r * 1.0);
              g.lineTo(x + r * 0.95, y + r * 1.1);
              g.stroke();
              tri(x + r * 0.95, y + r * 1.1, x + r * 1.25, y + r * 0.8, x + r * 0.95, y + r * 0.7);
              break;
            default:
              // rat
              g.ellipse(x, y - 8, r * 0.9, r * 0.7);
              g.fill();
              g.circle(x - r * 0.5, y + r * 0.55, r * 0.25);
              g.fill();
              g.circle(x + r * 0.5, y + r * 0.55, r * 0.25);
              g.fill();
          }
          // Eyes: red while winding up, crosses while staggered.
          var ey = y + r * 0.12,
            ex = r * 0.3;
          if (stag) {
            g.strokeColor = rgba(30, 20, 40);
            g.lineWidth = 5;
            for (var _i3 = 0, _arr2 = [-ex, ex]; _i3 < _arr2.length; _i3++) {
              var _sx = _arr2[_i3];
              g.moveTo(x + _sx - 9, ey - 9);
              g.lineTo(x + _sx + 9, ey + 9);
              g.moveTo(x + _sx - 9, ey + 9);
              g.lineTo(x + _sx + 9, ey - 9);
            }
            g.stroke();
          } else {
            var w = m.windup;
            g.fillColor = w ? TELL[w.kind].fill : rgba(250, 245, 220);
            g.circle(x - ex, ey, 10);
            g.fill();
            g.circle(x + ex, ey, 10);
            g.fill();
          }
        };
        _proto.drawWindup = function drawWindup(g, f) {
          var w = f.monster.windup;
          this.parryText.node.active = false;
          if (this.feintGhost && this.clockMs < this.feintGhost.untilMs) {
            // The side the pose came from: a fading grey ring.
            var q = this.inputPos(this.feintGhost.dir);
            g.lineWidth = 6;
            g.strokeColor = rgba(200, 200, 210, Math.round(200 * (this.feintGhost.untilMs - this.clockMs) / 400));
            g.circle(q.x, q.y, FIGHT_LAYOUT.markerRadius + 16);
            g.stroke();
          }
          if (!w) return;
          var k = TELL[w.kind];
          var total = w.hitAtMs - w.startedAtMs;
          var left = w.hitAtMs - f.timeMs;
          var prog = Math.max(0, Math.min(1, 1 - left / total));
          // Hold (the pose) then strike: the strike makes the marker bigger and the line solid.
          var striking = f.timeMs >= w.strikeAtMs;
          var canParry = w.kind !== 'unblockable';
          var inParry = canParry && left <= f.tuning.parryWindowMs;
          var p = this.inputPos(w.dir);
          var v = dirVector(w.dir);
          var pulse = 0.5 + 0.5 * Math.sin(this.clockMs / 45);
          var r = FIGHT_LAYOUT.markerRadius + (striking ? 24 : 16);
          // Strike line from the body to the marker.
          g.lineWidth = striking ? 14 : 8;
          g.strokeColor = inParry && w.kind === 'normal' ? C_GOLD : rgba(k.line.r, k.line.g, k.line.b, striking ? 255 : Math.round(120 + 135 * pulse));
          g.moveTo(FIGHT_LAYOUT.monsterX + v.x * (FIGHT_LAYOUT.bodyRadius + 18), FIGHT_LAYOUT.monsterY + v.y * (FIGHT_LAYOUT.bodyRadius + 18));
          g.lineTo(p.x - v.x * r, p.y - v.y * r);
          g.stroke();
          // Marker: dark disc, the parry window as a gold arc on the rim, and the elapsed time as a filling pie.
          g.fillColor = inParry && w.kind === 'normal' ? rgba(120, 90, 0) : k.disc;
          g.circle(p.x, p.y, r);
          g.fill();
          if (canParry) {
            var parryFrom = Math.max(0, 1 - f.tuning.parryWindowMs / total);
            g.lineWidth = 6;
            g.strokeColor = rgba(255, 215, 70, 200);
            this.arcPath(g, p.x, p.y, r + 7, parryFrom, 1);
            g.stroke();
          }
          g.fillColor = inParry && w.kind === 'normal' ? C_GOLD : rgba(k.fill.r, k.fill.g, k.fill.b, Math.round(150 + 105 * pulse));
          this.piePath(g, p.x, p.y, r - 4, prog);
          g.fill();
          g.lineWidth = striking ? 6 : 4;
          g.strokeColor = inParry ? rgba(255, 255, 255) : k.rim;
          g.circle(p.x, p.y, r);
          g.stroke();
          // The word on the marker: PARRY in the window (normal), DODGE all along (purple), PARRY! all along (white).
          if (inParry || w.kind !== 'normal') {
            this.parryText.string = k.word;
            this.parryText.color = k.wordColor;
            this.parryText.node.active = true;
            this.parryText.node.setPosition(p.x, p.y, 0);
          }
        }

        /** Clockwise from 12 o'clock, fractions 0..1 of a full turn (avoids the engine's arc direction flag). */;
        _proto.arcPath = function arcPath(g, cx, cy, r, from, to) {
          var n = Math.max(2, Math.ceil((to - from) * 48));
          for (var i = 0; i <= n; i++) {
            var a = Math.PI / 2 - (from + (to - from) * i / n) * Math.PI * 2;
            var x = cx + Math.cos(a) * r,
              y = cy + Math.sin(a) * r;
            if (i === 0) g.moveTo(x, y);else g.lineTo(x, y);
          }
        };
        _proto.piePath = function piePath(g, cx, cy, r, frac) {
          if (frac <= 0) return;
          g.moveTo(cx, cy);
          var n = Math.max(2, Math.ceil(frac * 48));
          for (var i = 0; i <= n; i++) {
            var a = Math.PI / 2 - frac * Math.PI * 2 * i / n;
            g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          }
          g.close();
        };
        _proto.drawPlayerDefence = function drawPlayerDefence(g, f) {
          var b = f.player.block;
          if (b) {
            var v = dirVector(b.dir);
            var a = Math.atan2(v.y, v.x);
            var rr = FIGHT_LAYOUT.ringRadius + FIGHT_LAYOUT.markerRadius + 30;
            g.lineWidth = 14;
            g.strokeColor = C_CYAN;
            for (var i = 0; i <= 12; i++) {
              var t = a - 0.4 + 0.8 * i / 12;
              var x = FIGHT_LAYOUT.monsterX + Math.cos(t) * rr,
                y = FIGHT_LAYOUT.monsterY + Math.sin(t) * rr;
              if (i === 0) g.moveTo(x, y);else g.lineTo(x, y);
            }
            g.stroke();
          }
          var d = f.player.dodge;
          if (d) {
            var sx = d.side === 'left' ? -1 : 1;
            g.fillColor = rgba(90, 220, 255, 60);
            g.rect(sx < 0 ? -FIGHT_LAYOUT.halfW : FIGHT_LAYOUT.halfW - 60, FIGHT_LAYOUT.statusY + 30, 60, 900);
            g.fill();
          }
        };
        _proto.drawPlayer = function drawPlayer(g, f) {
          var p = f.player;
          this.drawBar(g, 0, FIGHT_LAYOUT.playerHpY, FIGHT_LAYOUT.barWidth, 34, p.hp / p.maxHp, rgba(80, 200, 110));
          var lowSta = p.stamina < COMBAT.staminaCost.slash;
          this.drawBar(g, 0, FIGHT_LAYOUT.playerStaminaY, FIGHT_LAYOUT.barWidth, 26, p.stamina / p.maxStamina, lowSta ? rgba(200, 120, 40) : rgba(230, 200, 70));
          this.hpText.string = 'HP ' + Math.ceil(p.hp) + ' / ' + p.maxHp;
          this.staminaText.string = 'Stamina ' + Math.floor(p.stamina);
        };
        _proto.drawTexts = function drawTexts(f) {
          var m = f.monster;
          var roaring = m.stage > 0 && !m.windup && m.phase === 'idle' && f.timeMs < this.stageAtMs + MONSTERS[m.typeId].stages[m.stage].introMs;
          this.monsterState.string = m.phase === 'staggered' ? 'STAGGERED' : roaring ? MONSTERS[m.typeId].stages[m.stage].name.toUpperCase() + '!' : '';
          this.monsterState.color = roaring ? C_RED : C_GOLD;
          for (var i = 0; i < this.eventLabels.length; i++) {
            var line = this.eventLines[i];
            var l = this.eventLabels[i];
            l.string = line && !f.winner ? line.text : ''; // the end screen sits over these lines
            if (line) l.color = rgba(line.color.r, line.color.g, line.color.b, i === 0 ? 255 : 150);
          }
          var combo = f.player.combo.slice(-3);
          this.comboLabel.string = combo.length ? combo.map(function (c) {
            return ARROW[c.input];
          }).join('  ') : ' ';
          var fresh = combo.length > 0 && f.timeMs - combo[0].atMs <= COMBAT.comboWindowMs;
          this.comboLabel.color = fresh ? C_TEXT : C_DIM;
          var b = f.player.block,
            d = f.player.dodge;
          var stunned = f.player.stunUntilMs > f.timeMs;
          this.statusLabel.string = stunned ? 'GUARD BROKEN' : d ? 'Dodging ' + (d.side === 'left' ? '←' : '→') : b ? 'Blocking ' + ARROW[b.dir] : ' ';
          this.statusLabel.color = stunned ? C_RED : C_CYAN;
          var shown = this.clockMs - this.fightStartedAtClockMs;
          var fade = Math.max(0, Math.min(1, (FIGHT_LAYOUT.hintMs - shown) / FIGHT_LAYOUT.hintFadeMs));
          this.hintLabel.node.active = fade > 0;
          this.hintLabel.color = rgba(235, 235, 240, Math.round(255 * fade));
        }

        /** The speed row, top right: the current speed is a gold button with dark text. */;
        _proto.drawSpeed = function drawSpeed(g) {
          var _this2 = this;
          FIGHT_SPEED.choices.forEach(function (speed, i) {
            var r = speedButtonRect(i);
            var on = speed === tuneValues().gameSpeed;
            g.fillColor = on ? C_GOLD : rgba(45, 45, 58);
            g.strokeColor = on ? rgba(255, 245, 200) : rgba(110, 110, 130);
            g.lineWidth = on ? 4 : 2;
            g.roundRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, 12);
            g.fill();
            g.stroke();
            _this2.speedLabels[i].color = on ? rgba(40, 30, 0) : C_DIM;
          });
        };
        _proto.drawPopups = function drawPopups(frameMs) {
          var life = 800;
          this.popups = this.popups.filter(function (p) {
            p.ageMs += frameMs;
            if (p.ageMs >= life) {
              p.label.node.destroy();
              return false;
            }
            p.label.node.setPosition(p.x, p.y + p.ageMs * 0.08, 0);
            p.label.color = rgba(p.color.r, p.color.g, p.color.b, Math.round(255 * (1 - p.ageMs / life)));
            return true;
          });
        };
        _proto.drawOverlay = function drawOverlay() {
          var g = this.overlayG;
          g.clear();
          g.fillColor = rgba(10, 10, 16, 242);
          g.rect(-FIGHT_LAYOUT.halfW, -FIGHT_LAYOUT.halfH, FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          g.fill();
          for (var _iterator6 = _createForOfIteratorHelperLoose(this.buttons), _step6; !(_step6 = _iterator6()).done;) {
            var b = _step6.value;
            var current = b.monsterId === this.monsterId;
            g.fillColor = current ? rgba(70, 90, 140) : rgba(50, 50, 66);
            g.strokeColor = b.label.string === 'Fight again' ? C_GOLD : rgba(150, 150, 170);
            g.lineWidth = 4;
            g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 16);
            g.fill();
            g.stroke();
          }
        };
        _proto.addGraphics = function addGraphics(parent) {
          var n = new Node('graphics');
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(n);
          return n.addComponent(Graphics);
        };
        _proto.makeButton = function makeButton(x, y, w, h, text, action) {
          var label = makeLabel(this.overlay, text, h >= 90 ? 40 : 25, x, y, C_TEXT);
          return {
            x: x,
            y: y,
            w: w,
            h: h,
            label: label,
            action: action
          };
        };
        _createClass(FightPage, [{
          key: "state",
          get: function get() {
            return this.fight;
          }

          /** The game speed (fight clock = speed x real time). */
        }, {
          key: "speed",
          get: function get() {
            return tuneValues().gameSpeed;
          }
        }]);
        return FightPage;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/frame.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './config.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, step, FIGHT_SPEED;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      step = module.step;
    }, function (module) {
      FIGHT_SPEED = module.FIGHT_SPEED;
    }],
    execute: function () {
      exports({
        gameFrameMs: gameFrameMs,
        runFightFrame: runFightFrame,
        speedButtonAt: speedButtonAt,
        speedButtonRect: speedButtonRect
      });
      cclegacy._RF.push({}, "dee74eWbdlJio2qHRUr/R5l", "frame", undefined);
      /** Game milliseconds for one frame: the real frame is first cut to maxFrameMs, then scaled by the speed. */
      function gameFrameMs(realDtMs, speed, maxFrameMs) {
        return Math.min(realDtMs, maxFrameMs) * speed;
      }

      /** Rectangle (centre and size) of speed button i, in design pixels around the screen centre. */
      function speedButtonRect(i) {
        var s = FIGHT_SPEED;
        var n = s.choices.length;
        var x = s.rowRightX - s.buttonW / 2 - (n - 1 - i) * (s.buttonW + s.gap);
        return {
          x: x,
          y: s.rowY,
          w: s.buttonW,
          h: s.buttonH
        };
      }

      /** Index of the speed button under (x, y), or -1. */
      function speedButtonAt(x, y) {
        for (var i = 0; i < FIGHT_SPEED.choices.length; i++) {
          var r = speedButtonRect(i);
          if (Math.abs(x - r.x) <= r.w / 2 && Math.abs(y - r.y) <= r.h / 2) return i;
        }
        return -1;
      }

      /**
       * Runs one frame. `pageClockMs` is the page clock at the START of the frame: step() applies the commands
       * at the fight time of the frame start, so holds are judged at that moment too. A block therefore never
       * starts less than holdMs (real) after the finger landed, at any speed and however long the frame is,
       * and a late press is never turned into a parry. The scaled frame time is what goes into the log, so
       * replayFight() reproduces the fight.
       */
      function runFightFrame(fight, gestures, pending, log, pageClockMs, realDtMs, speed, maxFrameMs) {
        for (var _iterator = _createForOfIteratorHelperLoose(gestures.tick(pageClockMs)), _step; !(_step = _iterator()).done;) {
          var c = _step.value;
          pending.push(c);
        }
        var commands = pending.splice(0);
        var dtMs = gameFrameMs(realDtMs, speed, maxFrameMs);
        log.push({
          dtMs: dtMs,
          commands: commands
        });
        return step(fight, commands, dtMs);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gestures.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        dirOf: dirOf,
        dirVector: dirVector
      });
      cclegacy._RF.push({}, "a3676/xwXZLDrKNQkGGkPt7", "gestures", undefined); // Turns finger (or mouse) movements into combat commands. No engine import, so it is tested with
      // node (games/karaya/tests/gestures.test.ts). Coordinates: design pixels, origin at the screen
      // centre, y up. Time: any millisecond clock that only goes forward (the page passes its own).
      /** Compass direction of a vector (y up). Ties between two sectors cannot happen in practice. */
      function dirOf(dx, dy) {
        var order = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
        var sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
        return order[(sector + 8) % 8];
      }

      /** Unit vector of a direction (y up), for drawing. */
      function dirVector(d) {
        var order = ['E', 'NE', 'N', 'NW', 'W', 'SW', 'S', 'SE'];
        var a = order.indexOf(d) * (Math.PI / 4);
        return {
          x: Math.cos(a),
          y: Math.sin(a)
        };
      }
      var Gestures = exports('Gestures', /*#__PURE__*/function () {
        function Gestures(cfg, /** Centre of the 8 directions and of the stab circle. */
        centreX, centreY, /** Half the screen width: the edge strips are measured from +-halfW. */
        halfW) {
          this.fingers = {};
          /** The finger that owns the current block (the core holds one block at a time). */
          this.blockFinger = null;
          this.cfg = cfg;
          this.centreX = centreX;
          this.centreY = centreY;
          this.halfW = halfW;
        }
        var _proto = Gestures.prototype;
        _proto.down = function down(id, x, y, nowMs) {
          var fromEdge = Math.abs(x) >= this.halfW - this.cfg.edgeWidth;
          this.fingers[id] = {
            startX: x,
            startY: y,
            startMs: nowMs,
            x: x,
            y: y,
            kind: 'pending',
            fromEdge: fromEdge,
            blockDir: null
          };
          return [];
        };
        _proto.move = function move(id, x, y, nowMs) {
          var f = this.fingers[id];
          if (!f) return [];
          f.x = x;
          f.y = y;
          if (f.kind === 'pending') return this.trySwipe(f, nowMs);
          if (f.kind === 'block' && this.blockFinger === id && !this.inCentre(x, y)) {
            var d = this.sideOf(x, y);
            if (d !== f.blockDir) {
              f.blockDir = d;
              return [{
                kind: 'blockStart',
                dir: d
              }];
            }
          }
          return [];
        };
        _proto.up = function up(id, x, y, nowMs) {
          var f = this.fingers[id];
          if (!f) return [];
          delete this.fingers[id];
          f.x = x;
          f.y = y;
          if (f.kind === 'block') {
            if (this.blockFinger !== id) return [];
            this.blockFinger = null;
            return [{
              kind: 'blockStop'
            }];
          }
          if (f.kind !== 'pending') return [];
          var swipe = this.trySwipe(f, nowMs);
          if (swipe.length) return swipe;
          var dist = Math.hypot(x - f.startX, y - f.startY);
          if (dist < this.cfg.tapMaxMove && nowMs - f.startMs <= this.cfg.tapMaxMs && this.inCentre(f.startX, f.startY)) {
            return [{
              kind: 'stab'
            }];
          }
          return [];
        }

        /** Call every frame: a finger that has stayed still long enough outside the centre becomes a block. */;
        _proto.tick = function tick(nowMs) {
          var out = [];
          for (var _i = 0, _Object$keys = Object.keys(this.fingers); _i < _Object$keys.length; _i++) {
            var key = _Object$keys[_i];
            var _id = Number(key);
            var f = this.fingers[_id];
            if (f.kind !== 'pending' || nowMs - f.startMs < this.cfg.holdMs) continue;
            if (Math.hypot(f.x - f.startX, f.y - f.startY) >= this.cfg.holdMaxMove) continue;
            if (this.inCentre(f.x, f.y)) continue;
            f.kind = 'block';
            f.blockDir = this.sideOf(f.x, f.y);
            this.blockFinger = _id;
            out.push({
              kind: 'blockStart',
              dir: f.blockDir
            });
          }
          return out;
        }

        /** Forget every finger (page leaves or a fight restarts). Sends blockStop if a block was held. */;
        _proto.reset = function reset() {
          var wasBlocking = this.blockFinger !== null;
          this.fingers = {};
          this.blockFinger = null;
          return wasBlocking ? [{
            kind: 'blockStop'
          }] : [];
        }

        /** Direction of the held block finger, or null (for drawing the finger's side). */;
        _proto.heldBlockDir = function heldBlockDir() {
          if (this.blockFinger === null) return null;
          var f = this.fingers[this.blockFinger];
          return f ? f.blockDir : null;
        };
        _proto.trySwipe = function trySwipe(f, nowMs) {
          var dx = f.x - f.startX,
            dy = f.y - f.startY;
          var dist = Math.hypot(dx, dy);
          var c = this.cfg;
          if (f.fromEdge && dist >= c.dodgeMinDist && nowMs - f.startMs <= c.dodgeMaxMs && Math.abs(dx) >= c.dodgeHorizontalRatio * Math.abs(dy)) {
            f.kind = 'done';
            return [{
              kind: 'dodge',
              side: dx < 0 ? 'left' : 'right'
            }];
          }
          if (dist >= c.swipeMinDist) {
            f.kind = 'done';
            return [{
              kind: 'slash',
              dir: dirOf(dx, dy)
            }];
          }
          return [];
        };
        _proto.inCentre = function inCentre(x, y) {
          return Math.hypot(x - this.centreX, y - this.centreY) <= this.cfg.centreRadius;
        };
        _proto.sideOf = function sideOf(x, y) {
          return dirOf(x - this.centreX, y - this.centreY);
        };
        return Gestures;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./boot.ts', './balance.ts', './bots.ts', './character.ts', './combat2.ts', './bots2.ts', './changes.ts', './character2.ts', './combat.ts', './monsters.ts', './skills.ts', './targets.ts', './tuning.ts', './monster.ts', './rng.ts', './save.ts', './types.ts', './main.ts', './whats-new-text.ts', './whats-new.ts', './config.ts', './fight-page.ts', './frame.ts', './gestures.ts', './config2.ts', './tune-panel.ts', './tune-store.ts', './tune-values.ts', './clipboard.ts', './save-slot.ts', './storage.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/main.ts", ['cc', './boot.ts', './fight-page.ts', './config.ts'], function () {
  var cclegacy, startGame, FightPage, FIGHT_MONSTERS;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      startGame = module.startGame;
    }, function (module) {
      FightPage = module.FightPage;
    }, function (module) {
      FIGHT_MONSTERS = module.FIGHT_MONSTERS;
    }],
    execute: function () {
      cclegacy._RF.push({}, "0d607+5Cx1NBL6dz373YQcb", "main", undefined);
      startGame(function () {
        return new FightPage(FIGHT_MONSTERS[0]);
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/monster.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat.ts', './monsters.ts', './rng.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, MONSTER_TIMING, MONSTERS, nextRandom, pick, nextInt;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MONSTER_TIMING = module.MONSTER_TIMING;
    }, function (module) {
      MONSTERS = module.MONSTERS;
    }, function (module) {
      nextRandom = module.nextRandom;
      pick = module.pick;
      nextInt = module.nextInt;
    }],
    execute: function () {
      exports({
        afterAttack: afterAttack,
        attackById: attackById,
        checkStage: checkStage,
        currentStage: currentStage,
        feintSwitch: feintSwitch,
        gapEnd: gapEnd,
        gapMiddle: gapMiddle,
        levelGapMs: levelGapMs,
        monsterType: monsterType,
        onPlayerStrike: onPlayerStrike,
        restoreGuardAfterAttack: restoreGuardAfterAttack,
        startAttack: startAttack,
        startGap: startGap
      });
      cclegacy._RF.push({}, "4b39d4MQhtDNqHFYobCF/QP", "monster", undefined);
      function monsterType(typeId) {
        var t = MONSTERS[typeId];
        if (!t) throw new Error('unknown monster type: ' + typeId);
        return t;
      }
      function currentStage(f) {
        return monsterType(f.monster.typeId).stages[f.monster.stage];
      }
      function attackById(stage, id) {
        for (var _iterator = _createForOfIteratorHelperLoose(stage.attacks), _step; !(_step = _iterator()).done;) {
          var a = _step.value;
          if (a.id === id) return a;
        }
        throw new Error('unknown attack: ' + id);
      }

      /** Strike gap of a monster level: through Eric's anchor points, the same factor per level in between. */
      function levelGapMs(level) {
        var pts = MONSTER_TIMING.gapAnchors;
        if (level <= pts[0].level) return pts[0].gapMs;
        for (var i = 1; i < pts.length; i++) {
          var a = pts[i - 1];
          var b = pts[i];
          if (level <= b.level || i === pts.length - 1) {
            var perLevel = Math.pow(b.gapMs / a.gapMs, 1 / (b.level - a.level));
            return a.gapMs * Math.pow(perLevel, level - a.level);
          }
        }
        return pts[pts.length - 1].gapMs;
      }

      /** The gap after an attack (or at the start): recover until its middle, then idle until its end. */
      function startGap(f) {
        var m = f.monster;
        var type = monsterType(m.typeId);
        var st = currentStage(f);
        var gap = levelGapMs(type.level) * st.gapScale * f.tuning.monsterGapScale;
        if (st.gapJitter > 0) gap *= 1 + st.gapJitter * nextRandom(f);
        var total = Math.max(1, Math.round(gap));
        var half = Math.floor(total / 2);
        m.phase = 'recover';
        m.phaseUntilMs = f.timeMs + half;
        m.gapRestMs = total - half;
      }
      function setGuard(f, guard, reason, events) {
        f.monster.guard = guard.slice();
        events.push({
          type: 'guardChange',
          atMs: f.timeMs,
          guard: guard.slice(),
          reason: reason
        });
      }
      function moveGuard(f, events) {
        var m = f.monster;
        var st = currentStage(f);
        var n = st.guardSets.length;
        if (n < 2) return;
        m.guardSetIndex = st.guardMove === 'cycle' ? (m.guardSetIndex + 1) % n : (m.guardSetIndex + nextInt(f, 1, n - 1)) % n;
        setGuard(f, st.guardSets[m.guardSetIndex], 'move', events);
      }

      /** The middle of the gap: maybe move the guard; then wait for the rest of the gap. */
      function gapMiddle(f, events) {
        var m = f.monster;
        var st = currentStage(f);
        if (st.guardChangeChance > 0 && nextRandom(f) < st.guardChangeChance) moveGuard(f, events);
        m.phase = 'idle';
        m.phaseUntilMs = f.timeMs + m.gapRestMs;
      }
      function pickAttack(f) {
        var st = currentStage(f);
        var total = 0;
        for (var _iterator2 = _createForOfIteratorHelperLoose(st.attacks), _step2; !(_step2 = _iterator2()).done;) {
          var a = _step2.value;
          total += a.weight;
        }
        var r = nextRandom(f) * total;
        for (var _iterator3 = _createForOfIteratorHelperLoose(st.attacks), _step3; !(_step3 = _iterator3()).done;) {
          var _a = _step3.value;
          if (_a.weight <= 0) continue;
          if ((r -= _a.weight) < 0) return _a;
        }
        for (var _iterator4 = _createForOfIteratorHelperLoose(st.attacks), _step4; !(_step4 = _iterator4()).done;) {
          var _a2 = _step4.value;
          if (_a2.weight > 0) return _a2;
        }
        return st.attacks[0];
      }

      /** The end of the gap: the next attack starts. */
      function gapEnd(f, events) {
        startAttack(f, pickAttack(f), false, events);
      }

      /** Winds up an attack now: hold (twice for a feint, on two sides), then strike; the hit lands at the end. */
      function startAttack(f, a, riposte, events) {
        var m = f.monster;
        var now = f.timeMs;
        var scale = f.tuning.monsterWindupScale;
        var hold = Math.max(0, Math.round(f.tuning.monsterHoldMs * (a.holdScale === undefined ? 1 : a.holdScale) * scale));
        var strike = Math.max(1, Math.round(f.tuning.monsterStrikeMs * (a.strikeScale === undefined ? 1 : a.strikeScale) * scale));
        var dir = pick(f, a.dirs);
        var feint = !!a.feintChance && a.dirs.length > 1 && nextRandom(f) < a.feintChance;
        var strikeAtMs = now + (feint ? 2 * hold : hold);
        var hitAtMs = strikeAtMs + strike;
        m.phase = 'windup';
        m.phaseUntilMs = hitAtMs;
        m.windup = {
          attackId: a.id,
          dir: dir,
          kind: a.kind,
          startedAtMs: now,
          feintAtMs: feint ? now + hold : null,
          strikeAtMs: strikeAtMs,
          hitAtMs: hitAtMs
        };
        if (a.guardDuring) setGuard(f, a.guardDuring, 'attack', events);
        events.push({
          type: 'windupStart',
          atMs: now,
          dir: dir,
          hitAtMs: hitAtMs,
          strikeAtMs: strikeAtMs,
          kind: a.kind,
          attackId: a.id,
          riposte: riposte
        });
      }

      /** A feint's first pose ends: the attack switches to another of its sides. */
      function feintSwitch(f, events) {
        var w = f.monster.windup;
        if (!w) return;
        var a = attackById(currentStage(f), w.attackId);
        var others = a.dirs.filter(function (d) {
          return d !== w.dir;
        });
        var from = w.dir;
        w.dir = others.length ? pick(f, others) : w.dir;
        w.feintAtMs = null;
        events.push({
          type: 'windupFeint',
          atMs: f.timeMs,
          from: from,
          dir: w.dir
        });
      }

      /** After a wind-up ends (hit or cancel): an attack's own guard goes back to the guard set. */
      function restoreGuardAfterAttack(f, attackId, events) {
        var st = currentStage(f);
        var a = st.attacks.find(function (x) {
          return x.id === attackId;
        });
        if (a && a.guardDuring && f.monster.phase !== 'staggered') setGuard(f, st.guardSets[f.monster.guardSetIndex], 'attack', events);
      }

      /** After an attack has landed (not parried): the next hit of its string, or the gap. */
      function afterAttack(f, attackId, events) {
        var st = currentStage(f);
        var a = st.attacks.find(function (x) {
          return x.id === attackId;
        });
        if (a && a.then) startAttack(f, attackById(st, a.then), false, events);else startGap(f);
      }

      /**
       * The player struck `input` (one call per accepted strike or skill). Counts repeats; a monster that reads
       * repeats covers that input once the count is reached. A strike into a covered side may draw a riposte.
       */
      function onPlayerStrike(f, input, intoGuard, events) {
        var m = f.monster;
        if (f.winner) return;
        var st = currentStage(f);
        if (m.repeat && m.repeat.input === input) m.repeat.count++;else m.repeat = {
          input: input,
          count: 1
        };
        var free = m.phase === 'idle' || m.phase === 'recover';
        if (st.readsRepeats > 0 && m.repeat.count >= st.readsRepeats && free && m.guard.indexOf(input) < 0) {
          m.repeat.count = 0;
          var idx = -1;
          for (var i = 0; i < st.guardSets.length; i++) if (st.guardSets[i].indexOf(input) >= 0) {
            idx = i;
            break;
          }
          if (idx >= 0) {
            m.guardSetIndex = idx;
            setGuard(f, st.guardSets[idx], 'read', events);
          } else {
            setGuard(f, m.guard.concat([input]), 'read', events);
          }
        }
        if (intoGuard && free && st.riposte && st.riposteChance > 0 && nextRandom(f) < st.riposteChance) {
          startAttack(f, attackById(st, st.riposte), true, events);
        }
      }

      /** Moves to a later stage once its HP share is reached (boss phases). Returns true if the stage changed. */
      function checkStage(f, events) {
        var m = f.monster;
        var type = monsterType(m.typeId);
        var next = m.stage;
        for (var i = m.stage + 1; i < type.stages.length; i++) if (m.hp <= type.stages[i].fromHpShare * m.maxHp) next = i;
        if (next === m.stage || f.winner) return false;
        if (m.windup) {
          events.push({
            type: 'windupCancelled',
            atMs: f.timeMs,
            dir: m.windup.dir
          });
          m.windup = null;
        }
        if (m.phase === 'staggered') events.push({
          type: 'staggerEnd',
          atMs: f.timeMs
        });
        m.stage = next;
        m.guardSetIndex = 0;
        m.repeat = null;
        var st = type.stages[next];
        events.push({
          type: 'stageChange',
          atMs: f.timeMs,
          stage: next,
          name: st.name
        });
        setGuard(f, st.guardSets[0], 'stage', events);
        m.phase = 'idle';
        m.phaseUntilMs = f.timeMs + st.introMs;
        return true;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/monsters.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "3d82dML5+dHjq+4ycdFJ95x", "monsters", undefined); // Monsters of floors 1 to 10, one per floor; floor 10 is a boss with two stages. Names, looks, attack sets,
      // guards, HP and damage are an agent's guesses until Eric sets them (outline v0.1 sections 3.2, 4 and 9).
      // Timing follows Eric's rule (2026-12-08): hold 0.25 s, strike 0.15 s, then the level's strike gap
      // (data/combat.ts). Levels are the outline's "monster level = floor x 0.5" rounded up (a guess for floors
      // 1..10). Any `holdScale`, `strikeScale` or `gapScale` other than 1 deviates from Eric's times: marked
      // "deviation" below, for him to rule on. How to add a monster: docs/components/monsters/USE.md.
      var STRAIGHT = ['N', 'E', 'S', 'W'];
      var DIAGONAL = ['NE', 'SE', 'SW', 'NW'];
      var ALL = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

      /** A stage with the quiet defaults (no riposte, no reading, fixed rhythm); each monster overrides. */
      function stage(s) {
        return _extends({
          name: '',
          fromHpShare: 1,
          guardMove: 'random',
          guardChangeChance: 0.5,
          gapScale: 1,
          gapJitter: 0,
          readsRepeats: 0,
          riposteChance: 0,
          riposte: null,
          staggerScale: 1,
          introMs: 0
        }, s);
      }
      var g = function g() {
        for (var _len = arguments.length, sets = new Array(_len), _key = 0; _key < _len; _key++) {
          sets[_key] = arguments[_key];
        }
        return sets;
      };
      var MONSTERS = exports('MONSTERS', {
        mossRat: {
          id: 'mossRat',
          name: 'Moss Rat',
          floor: 1,
          level: 1,
          description: ['Bites from the four straight sides only (up, down, left, right), one bite at a time.', 'It guards one side and turns that guard clockwise around itself: strike the side it just left.'],
          looks: {
            shape: 'rat',
            color: [110, 140, 80]
          },
          maxHp: 360,
          stages: [stage({
            attacks: [{
              id: 'bite',
              name: 'Bite',
              weight: 1,
              dirs: STRAIGHT,
              damage: 10,
              kind: 'normal'
            }],
            guardSets: g(['W'], ['N'], ['E'], ['S']),
            guardMove: 'cycle',
            guardChangeChance: 0.6
          })]
        },
        caveBat: {
          id: 'caveBat',
          name: 'Cave Bat',
          floor: 2,
          level: 1,
          description: ['Swoops from the corners, often twice: the second swoop always comes from the opposite corner.', 'Its rhythm is uneven. It covers its top or its bottom, never its middle: stab it.'],
          looks: {
            shape: 'bat',
            color: [95, 80, 120]
          },
          maxHp: 330,
          stages: [stage({
            attacks: [{
              id: 'swoop',
              name: 'Swoop',
              weight: 3,
              dirs: DIAGONAL,
              damage: 11,
              kind: 'normal'
            }, {
              id: 'crossA',
              name: 'Double swoop',
              weight: 1,
              dirs: ['NE'],
              damage: 11,
              kind: 'normal',
              then: 'crossA2'
            }, {
              id: 'crossA2',
              name: 'Double swoop (back)',
              weight: 0,
              dirs: ['SW'],
              damage: 11,
              kind: 'normal'
            }, {
              id: 'crossB',
              name: 'Double swoop',
              weight: 1,
              dirs: ['NW'],
              damage: 11,
              kind: 'normal',
              then: 'crossB2'
            }, {
              id: 'crossB2',
              name: 'Double swoop (back)',
              weight: 0,
              dirs: ['SE'],
              damage: 11,
              kind: 'normal'
            }],
            guardSets: g(['N', 'NE', 'NW'], ['S', 'SE', 'SW']),
            guardChangeChance: 0.5,
            gapJitter: 0.6
          })]
        },
        caveGoblin: {
          id: 'caveGoblin',
          name: 'Cave Goblin',
          floor: 3,
          level: 2,
          description: ['Cuts from the sides and likes to feint: when its pose jumps from left to right (or back), the cut comes from the new side.', 'Hitting its shield makes it bash back at once. Hit where its shield is not.'],
          looks: {
            shape: 'goblin',
            color: [80, 160, 90]
          },
          maxHp: 430,
          stages: [stage({
            attacks: [{
              id: 'cut',
              name: 'Cut',
              weight: 2,
              dirs: ['W', 'E', 'NW', 'NE'],
              damage: 12,
              kind: 'normal'
            }, {
              id: 'trickCut',
              name: 'Trick cut',
              weight: 2,
              dirs: ['W', 'E'],
              damage: 12,
              kind: 'normal',
              feintChance: 0.6
            }, {
              id: 'shieldBash',
              name: 'Shield bash',
              weight: 0,
              dirs: ['N', 'S'],
              damage: 9,
              kind: 'normal'
            }],
            guardSets: g(['W', 'NW'], ['E', 'NE'], ['N', 'C'], ['S', 'SW']),
            guardChangeChance: 0.5,
            riposteChance: 0.6,
            riposte: 'shieldBash'
          })]
        },
        sporeToad: {
          id: 'sporeToad',
          name: 'Spore Toad',
          floor: 4,
          level: 2,
          description: ['Its belly slam is heavy: a plain block costs a lot of stamina, so parry or dodge it.', 'It spits spores low (purple): that cannot be blocked, only dodged.', 'Its belly (the centre) is always covered: slash its sides.'],
          looks: {
            shape: 'toad',
            color: [150, 130, 70]
          },
          maxHp: 410,
          stages: [stage({
            attacks: [
            // deviation: the slam holds its pose twice as long (0.5 s), because it is the heavy attack.
            {
              id: 'slam',
              name: 'Belly slam',
              weight: 3,
              dirs: ['N', 'NW', 'NE'],
              damage: 8,
              kind: 'normal',
              holdScale: 2,
              blockCostScale: 1.5
            }, {
              id: 'spit',
              name: 'Spore spit',
              weight: 1,
              dirs: ['S', 'SW', 'SE'],
              damage: 6,
              kind: 'unblockable'
            }],
            guardSets: g(['C', 'N'], ['C', 'S'], ['C', 'W', 'E']),
            guardChangeChance: 0.4,
            readsRepeats: 3
          })]
        },
        tunnelSpider: {
          id: 'tunnelSpider',
          name: 'Tunnel Spider',
          floor: 5,
          level: 3,
          description: ['Bites in strings of three from any side, quickly one after another; keep your eyes on the next flash.', 'Shoots web from above (purple): dodge it.', 'It covers either its four straight sides or its four corners and swaps every time: strike the other kind.'],
          looks: {
            shape: 'spider',
            color: [70, 60, 60]
          },
          maxHp: 400,
          stages: [stage({
            attacks: [{
              id: 'bite',
              name: 'Bite',
              weight: 2,
              dirs: ALL,
              damage: 10,
              kind: 'normal'
            }, {
              id: 'triple1',
              name: 'Triple bite',
              weight: 2,
              dirs: ALL,
              damage: 7,
              kind: 'normal',
              then: 'triple2'
            }, {
              id: 'triple2',
              name: 'Triple bite',
              weight: 0,
              dirs: ALL,
              damage: 7,
              kind: 'normal',
              then: 'triple3'
            }, {
              id: 'triple3',
              name: 'Triple bite',
              weight: 0,
              dirs: ALL,
              damage: 7,
              kind: 'normal'
            }, {
              id: 'web',
              name: 'Web',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 12,
              kind: 'unblockable'
            }],
            guardSets: g(['NE', 'SE', 'SW', 'NW'], ['N', 'E', 'S', 'W']),
            guardMove: 'cycle',
            guardChangeChance: 0.7
          })]
        },
        stoneGolem: {
          id: 'stoneGolem',
          name: 'Stone Golem',
          floor: 6,
          level: 3,
          description: ['Slow, heavy punches from above; blocking them costs double stamina. Its guard is wide: three sides and the centre.', 'When it raises both arms (purple, a long pose) it drops its whole guard: hit it, then dodge the slam, which cannot be blocked.'],
          looks: {
            shape: 'golem',
            color: [130, 125, 120]
          },
          maxHp: 380,
          stages: [stage({
            attacks: [{
              id: 'punch',
              name: 'Punch',
              weight: 3,
              dirs: ['N', 'NW', 'NE'],
              damage: 8,
              kind: 'normal',
              blockCostScale: 2
            },
            // deviation: the slam holds 2.5x Eric's pose (0.625 s): the opening the player is meant to use.
            {
              id: 'slam',
              name: 'Ground slam',
              weight: 1,
              dirs: ['N', 'S'],
              damage: 12,
              kind: 'unblockable',
              holdScale: 2.5,
              guardDuring: []
            }],
            guardSets: g(['N', 'NE', 'NW', 'C'], ['W', 'NW', 'SW', 'C'], ['E', 'NE', 'SE', 'C']),
            guardChangeChance: 0.4,
            staggerScale: 0.8
          })]
        },
        hollowKnight: {
          id: 'hollowKnight',
          name: 'Hollow Knight',
          floor: 7,
          level: 4,
          description: ['A trained swordsman: its guard covers a quarter of its body and turns clockwise; the side opposite its guard is always open.', 'Hit the same side twice and it covers it; hit its guard and it answers with a quick pommel strike.', 'Cuts from any side, sometimes feints, and cuts twice left-right.'],
          looks: {
            shape: 'knight',
            color: [120, 130, 150]
          },
          maxHp: 460,
          stages: [stage({
            attacks: [{
              id: 'cut',
              name: 'Cut',
              weight: 3,
              dirs: ALL,
              damage: 13,
              kind: 'normal',
              feintChance: 0.15
            }, {
              id: 'twinCut',
              name: 'Twin cut',
              weight: 2,
              dirs: ['W'],
              damage: 11,
              kind: 'normal',
              then: 'twinCut2'
            }, {
              id: 'twinCut2',
              name: 'Twin cut',
              weight: 0,
              dirs: ['E'],
              damage: 11,
              kind: 'normal'
            }, {
              id: 'pommel',
              name: 'Pommel strike',
              weight: 0,
              dirs: ['N'],
              damage: 9,
              kind: 'normal'
            }],
            guardSets: g(['NW', 'N', 'NE', 'C'], ['NE', 'E', 'SE', 'C'], ['SE', 'S', 'SW', 'C'], ['SW', 'W', 'NW', 'C']),
            guardMove: 'cycle',
            guardChangeChance: 0.8,
            readsRepeats: 2,
            riposteChance: 0.6,
            riposte: 'pommel'
          })]
        },
        deepSerpent: {
          id: 'deepSerpent',
          name: 'Deep Serpent',
          floor: 8,
          level: 4,
          description: ['Lunges low from below and feints often.', 'Its coil from the side (gold-white) can only be parried: a plain block is crushed and a dodge does not get away. Wait for the strike, then hold.', 'It keeps its head (top) covered; its low body is always open.'],
          looks: {
            shape: 'serpent',
            color: [60, 120, 130]
          },
          maxHp: 320,
          stages: [stage({
            attacks: [{
              id: 'lunge',
              name: 'Lunge',
              weight: 3,
              dirs: ['S', 'SW', 'SE'],
              damage: 36,
              kind: 'normal',
              feintChance: 0.2
            },
            // deviation: the coil holds 1.6x Eric's pose (0.4 s) so a parry is learnable.
            {
              id: 'coil',
              name: 'Coil',
              weight: 1,
              dirs: ['W', 'E'],
              damage: 14,
              kind: 'parryOnly',
              holdScale: 1.6
            }],
            guardSets: g(['N', 'NE', 'NW'], ['N', 'C', 'NE'], ['N', 'C', 'NW']),
            guardChangeChance: 0.5,
            readsRepeats: 3
          })]
        },
        abyssWraith: {
          id: 'abyssWraith',
          name: 'Abyss Wraith',
          floor: 9,
          level: 5,
          description: ['Most of its claws are feints: wait for the second pose. Its void grasp (purple) cannot be blocked: dodge.', 'It covers all but two sides and moves its guard almost every breath; it covers a side you hit twice.', 'A parried wraith stays stunned almost twice as long: parrying is the way to beat it.'],
          looks: {
            shape: 'wraith',
            color: [140, 120, 190]
          },
          maxHp: 440,
          stages: [stage({
            attacks: [{
              id: 'claw',
              name: 'Claw',
              weight: 4,
              dirs: ALL,
              damage: 24,
              kind: 'normal',
              feintChance: 0.6
            }, {
              id: 'grasp',
              name: 'Void grasp',
              weight: 2,
              dirs: ALL,
              damage: 29,
              kind: 'unblockable'
            }],
            guardSets: g(['N', 'NE', 'E', 'SE', 'S', 'SW', 'C'], ['NE', 'E', 'SE', 'S', 'SW', 'W', 'C'], ['SE', 'S', 'SW', 'W', 'NW', 'N', 'C'], ['SW', 'W', 'NW', 'N', 'NE', 'E', 'C']),
            guardChangeChance: 0.9,
            readsRepeats: 2,
            staggerScale: 1.8
          })]
        },
        mossgateWarden: {
          id: 'mossgateWarden',
          name: 'Mossgate Warden',
          floor: 10,
          level: 5,
          description: ['Boss of the first ten floors. First stage: halberd sweeps from the sides (some feinted), a thrust from above that can only be parried (gold-white), and a pommel answer when you hit its guard, which turns clockwise.', 'At half health it enrages: faster, strings of three blows, a ground quake from below (purple: dodge) and a guard that jumps and covers what you repeat.', 'Save stamina for the second stage and parry the thrust: it opens the Warden for a long counter.'],
          looks: {
            shape: 'warden',
            color: [90, 110, 70]
          },
          maxHp: 1250,
          stages: [stage({
            name: 'Warden',
            attacks: [{
              id: 'sweep',
              name: 'Halberd sweep',
              weight: 3,
              dirs: ['W', 'E', 'SW', 'SE'],
              damage: 45,
              kind: 'normal',
              feintChance: 0.3
            },
            // deviation: the thrust holds 1.6x Eric's pose (0.4 s) so a parry is learnable.
            {
              id: 'thrust',
              name: 'Thrust',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 59,
              kind: 'parryOnly',
              holdScale: 1.6
            }, {
              id: 'pommel',
              name: 'Pommel strike',
              weight: 0,
              dirs: ['N'],
              damage: 34,
              kind: 'normal'
            }],
            guardSets: g(['N', 'NE', 'NW', 'C'], ['E', 'NE', 'SE'], ['S', 'SE', 'SW', 'C'], ['W', 'SW', 'NW']),
            guardMove: 'cycle',
            guardChangeChance: 0.6,
            readsRepeats: 3,
            riposteChance: 0.5,
            riposte: 'pommel',
            staggerScale: 1.3
          }), stage({
            name: 'Enraged',
            fromHpShare: 0.5,
            attacks: [{
              id: 'fury1',
              name: 'Fury',
              weight: 2,
              dirs: ALL,
              damage: 34,
              kind: 'normal',
              then: 'fury2'
            }, {
              id: 'fury2',
              name: 'Fury',
              weight: 0,
              dirs: ALL,
              damage: 34,
              kind: 'normal',
              then: 'fury3'
            }, {
              id: 'fury3',
              name: 'Fury',
              weight: 0,
              dirs: ALL,
              damage: 44,
              kind: 'normal'
            }, {
              id: 'sweep',
              name: 'Halberd sweep',
              weight: 2,
              dirs: ['W', 'E', 'SW', 'SE'],
              damage: 49,
              kind: 'normal',
              feintChance: 0.5
            }, {
              id: 'quake',
              name: 'Ground quake',
              weight: 1,
              dirs: ['S', 'SW', 'SE'],
              damage: 66,
              kind: 'unblockable'
            },
            // deviation: as in stage one.
            {
              id: 'thrust',
              name: 'Thrust',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 66,
              kind: 'parryOnly',
              holdScale: 1.6
            }, {
              id: 'pommel',
              name: 'Pommel strike',
              weight: 0,
              dirs: ['N'],
              damage: 37,
              kind: 'normal'
            }],
            guardSets: g(['N', 'NE', 'NW', 'C', 'E'], ['E', 'NE', 'SE', 'S'], ['S', 'SE', 'SW', 'C', 'W'], ['W', 'SW', 'NW', 'N']),
            guardMove: 'random',
            guardChangeChance: 0.7,
            // deviation: the enraged Warden's gaps are 0.8x its level's gap.
            gapScale: 0.8,
            readsRepeats: 2,
            riposteChance: 0.6,
            riposte: 'pommel',
            staggerScale: 1.3,
            introMs: 1500
          })]
        }
      });

      /** Monster ids in floor order (floor 1 first). */
      var MONSTER_ORDER = exports('MONSTER_ORDER', Object.keys(MONSTERS).sort(function (a, b) {
        return MONSTERS[a].floor - MONSTERS[b].floor;
      }));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/rng.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        nextInt: nextInt,
        nextRandom: nextRandom,
        pick: pick,
        seedRng: seedRng
      });
      cclegacy._RF.push({}, "6c739Fb25xGNpA9zV/0Hjxm", "rng", undefined); // Seeded random numbers (mulberry32). The state lives in the fight state, so a fight
      // replays exactly from its seed and recorded commands. The constants below are part of
      // the algorithm, not game numbers.
      /** Turns any number into a valid 32-bit RNG state. */
      function seedRng(seed) {
        return seed | 0;
      }

      /** Next float in [0, 1). Advances holder.rng. */
      function nextRandom(holder) {
        var t = holder.rng = holder.rng + 0x6d2b79f5 | 0;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      }

      /** Whole number in [min, max] (both included). */
      function nextInt(holder, min, max) {
        return min + Math.floor(nextRandom(holder) * (max - min + 1));
      }

      /** One element of a non-empty list. */
      function pick(holder, list) {
        return list[Math.floor(nextRandom(holder) * list.length)];
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/save-slot.ts", ['cc', './save.ts', './storage.ts'], function (exports) {
  var cclegacy, deserialize, serialize, storage;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      deserialize = module.deserialize;
      serialize = module.serialize;
    }, function (module) {
      storage = module;
    }],
    execute: function () {
      exports({
        clearSave: clearSave,
        loadCharacter: loadCharacter,
        saveCharacter: saveCharacter
      });
      cclegacy._RF.push({}, "68fe2J1Rx5LHbbj7ks/jbeR", "save-slot", undefined); // The one character save slot on this device, through platform/storage.ts. Before each save the current
      var SAVE_KEY = exports('SAVE_KEY', 'karaya.save.v1');
      var BACKUP_KEY = exports('BACKUP_KEY', 'karaya.save.v1.backup');

      /** Where a load came from: the main slot, the backup (main was bad or missing), or nothing usable. */

      /** Saves the character; the previous save, if it still reads as a good character, becomes the backup. */
      function saveCharacter(c, store) {
        if (store === void 0) {
          store = storage;
        }
        var prev = store.get(SAVE_KEY);
        if (prev !== null && deserialize(prev).ok) store.set(BACKUP_KEY, prev);
        store.set(SAVE_KEY, serialize(c));
      }

      /** The saved character, or the backup if the main save is missing or bad, or null. */
      function loadCharacter(store) {
        if (store === void 0) {
          store = storage;
        }
        var main = store.get(SAVE_KEY);
        if (main !== null) {
          var r = deserialize(main);
          if (r.ok) return {
            character: r.value,
            source: 'main'
          };
        }
        var backup = store.get(BACKUP_KEY);
        if (backup !== null) {
          var _r = deserialize(backup);
          if (_r.ok) return {
            character: _r.value,
            source: 'backup'
          };
        }
        return {
          character: null,
          source: 'none'
        };
      }

      /** Deletes both copies (a new game). */
      function clearSave(store) {
        if (store === void 0) {
          store = storage;
        }
        store.remove(SAVE_KEY);
        store.remove(BACKUP_KEY);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/save.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './combat.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, cleanName, statPointsSpent, statPointsEarned, perkPointsSpent, APPEARANCE_KEYS, xpToNext, PERK_IDS, perkPointsEarned, SAVE_VERSION, GENDERS, RACES, CHARACTER, STAT_IDS, SKILL_UNLOCKS, PERKS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      cleanName = module.cleanName;
      statPointsSpent = module.statPointsSpent;
      statPointsEarned = module.statPointsEarned;
      perkPointsSpent = module.perkPointsSpent;
      APPEARANCE_KEYS = module.APPEARANCE_KEYS;
      xpToNext = module.xpToNext;
      PERK_IDS = module.PERK_IDS;
      perkPointsEarned = module.perkPointsEarned;
    }, function (module) {
      SAVE_VERSION = module.SAVE_VERSION;
      GENDERS = module.GENDERS;
      RACES = module.RACES;
      CHARACTER = module.CHARACTER;
      STAT_IDS = module.STAT_IDS;
      SKILL_UNLOCKS = module.SKILL_UNLOCKS;
    }, function (module) {
      PERKS = module.PERKS;
    }],
    execute: function () {
      exports({
        deserialize: deserialize,
        serialize: serialize,
        validateCharacter: validateCharacter
      });
      cclegacy._RF.push({}, "11d4eval6VFRZV/xnYUsQ15", "save", undefined);

      /** Longest save string accepted (a real one is well under 1 KB). */
      var MAX_SAVE_LENGTH = 20000;
      /** One step per old version: MIGRATIONS[n] turns a version-n character into a version-(n + 1) one. */
      var MIGRATIONS = {
        // Version 1 is the first; add `1: (old) => ...` when SAVE_VERSION becomes 2.
      };
      function serialize(c) {
        var file = {
          v: SAVE_VERSION,
          character: c
        };
        return JSON.stringify(file);
      }
      function deserialize(text) {
        if (typeof text !== 'string') return bad('not a string');
        if (text.length > MAX_SAVE_LENGTH) return bad('too long');
        var parsed;
        try {
          parsed = JSON.parse(text);
        } catch (_unused) {
          return bad('not JSON');
        }
        if (!isObject(parsed)) return bad('not an object');
        var v = parsed.v;
        if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) return bad('no version');
        if (v > SAVE_VERSION) return bad('made by a newer game (version ' + v + ')');
        var data = parsed.character;
        for (var from = v; from < SAVE_VERSION; from++) {
          var m = MIGRATIONS[from];
          if (!m) return bad('no migration from version ' + from);
          data = m(data);
        }
        return validateCharacter(data);
      }

      /** Checks every field of a current-version character; see the file comment for what is clamped. */
      function validateCharacter(d) {
        if (!isObject(d)) return bad('character is not an object');
        var name = cleanName(d.name);
        if (name === null) return bad('name');
        if (typeof d.gender !== 'string' || !GENDERS.includes(d.gender)) return bad('gender');
        if (typeof d.race !== 'string' || !own(RACES, d.race)) return bad('race');
        var race = d.race;
        if (!isObject(d.appearance)) return bad('appearance');
        var appearance = {};
        for (var _iterator = _createForOfIteratorHelperLoose(APPEARANCE_KEYS), _step; !(_step = _iterator()).done;) {
          var _k = _step.value;
          var n = num(d.appearance[_k]);
          if (n === null) return bad('appearance.' + _k);
          appearance[_k] = clampInt(n, 0, CHARACTER.appearanceCounts[_k] - 1);
        }
        var levelN = num(d.level);
        if (levelN === null) return bad('level');
        var level = clampInt(levelN, 1, CHARACTER.levelCap);
        var xpN = num(d.xp);
        if (xpN === null) return bad('xp');
        var xp = level >= CHARACTER.levelCap ? 0 : clampInt(xpN, 0, xpToNext(level) - 1);
        var floorN = num(d.highestFloorCleared);
        if (floorN === null) return bad('highestFloorCleared');
        var highestFloorCleared = clampInt(floorN, 0, CHARACTER.floorCount);
        if (!isObject(d.stats)) return bad('stats');
        var stats = {};
        for (var _iterator2 = _createForOfIteratorHelperLoose(STAT_IDS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          var _n = num(d.stats[s]);
          if (_n === null) return bad('stats.' + s);
          stats[s] = clampInt(_n, CHARACTER.startStat, CHARACTER.startStat + statPointsEarned(level));
        }
        if (statPointsSpent(stats) > statPointsEarned(level)) return bad('more stat points spent than earned');
        if (!isObject(d.perks)) return bad('perks');
        var perks = {};
        for (var _iterator3 = _createForOfIteratorHelperLoose(PERK_IDS), _step3; !(_step3 = _iterator3()).done;) {
          var p = _step3.value;
          var raw = d.perks[p];
          var _n2 = raw === undefined ? 0 : num(raw);
          if (_n2 === null) return bad('perks.' + p);
          perks[p] = clampInt(_n2, 0, PERKS[p].maxRank);
        }
        if (!isObject(d.skills)) return bad('skills');
        var skills = {};
        for (var _iterator4 = _createForOfIteratorHelperLoose(SKILL_UNLOCKS), _step4; !(_step4 = _iterator4()).done;) {
          var u = _step4.value;
          if (u.level > level) continue; // a skill not unlocked at this level is dropped
          var _raw = d.skills[u.id];
          var _n3 = _raw === undefined ? 1 : num(_raw);
          if (_n3 === null) return bad('skills.' + u.id);
          skills[u.id] = clampInt(_n3, 1, CHARACTER.skillMaxRank);
        }
        var perkEarned = perkPointsEarned(level, highestFloorCleared);
        if (perkPointsSpent(perks, skills) > perkEarned) return bad('more perk points spent than earned');

        // The unspent points are whatever is left: a hand-edited count cannot add points.
        if (num(d.statPoints) === null) return bad('statPoints');
        if (num(d.perkPoints) === null) return bad('perkPoints');
        var statPoints = statPointsEarned(level) - statPointsSpent(stats);
        var perkPoints = perkEarned - perkPointsSpent(perks, skills);
        return {
          ok: true,
          value: {
            name: name,
            gender: d.gender,
            race: race,
            appearance: appearance,
            level: level,
            xp: xp,
            stats: stats,
            statPoints: statPoints,
            perkPoints: perkPoints,
            perks: perks,
            skills: skills,
            highestFloorCleared: highestFloorCleared
          }
        };
      }
      function bad(reason) {
        return {
          ok: false,
          reason: 'bad save: ' + reason
        };
      }
      function isObject(v) {
        return typeof v === 'object' && v !== null && !Array.isArray(v);
      }
      function own(o, k) {
        return Object.prototype.hasOwnProperty.call(o, k);
      }

      /** A finite number, or null (strings, NaN, Infinity, missing are not numbers). */
      function num(v) {
        return typeof v === 'number' && Number.isFinite(v) ? v : null;
      }
      function clampInt(n, min, max) {
        var i = Math.floor(n);
        return i < min ? min : i > max ? max : i;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/skills.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "cb2c8CETKhGp65WO6aSCbDE", "skills", undefined); // Skills = 3-input combos (outline v0.1 section 3.3). Combos, upgrade steps and max rank
      // are from the outline; damage multipliers, crit bonus, stamina cost and recovery are an
      // agent's starting values. Arrows map to directions: up = N, down = S, left = W,
      // right = E, down-left = SW, down-right = SE; centre tap = C.
      var SKILLS = exports('SKILLS', [{
        id: 'crossCut',
        name: 'Cross Cut',
        combo: ['W', 'E', 'S'],
        // outline: ← → ↓
        maxRank: 5,
        staminaCost: 15,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'slash',
          hits: 1,
          damageMult: 2.5,
          // agent: "heavy slash"
          damageMultPerRank: 0.375,
          // outline: +15% damage per rank (15% of 2.5)
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: true,
          // outline: "ignores 1 guard direction"
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        }
      }, {
        id: 'piercingThrust',
        name: 'Piercing Thrust',
        combo: ['C', 'C', 'C'],
        // outline: ● ● ●
        maxRank: 5,
        staminaCost: 12,
        // agent
        recoveryMs: 300,
        // agent
        strike: {
          attack: 'stab',
          hits: 3,
          // outline: "3 fast stabs"
          damageMult: 0.6,
          // agent (balance pass): with Eric's strike gap, full-damage stabs made stab spam the best play
          damageMultPerRank: 0,
          critBonus: 0.25,
          // agent: "high crit"
          critBonusPerRank: 0.05,
          // outline: +5% crit per rank
          ignoresGuardOnHitSide: false,
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        }
      }, {
        id: 'risingMoon',
        name: 'Rising Moon',
        combo: ['SW', 'SE', 'N'],
        // outline: ↙ ↘ ↑
        maxRank: 5,
        staminaCost: 15,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'slash',
          hits: 1,
          damageMult: 1.5,
          // agent: "launch strike"
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          stunMs: 1000,
          // outline: "stuns 1 s"
          stunMsPerRank: 300,
          // outline: +0.3 s stun per rank
          stunNeedsOpenHit: true // agent: a strike into a covered side does not stun
        }
      }]);

      /** Ranks a new fight uses when the caller gives none: all three MVP skills at rank 1 (agent). */
      var DEFAULT_SKILL_RANKS = exports('DEFAULT_SKILL_RANKS', {
        crossCut: 1,
        piercingThrust: 1,
        risingMoon: 1
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/storage.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        get: get,
        remove: remove,
        set: set
      });
      cclegacy._RF.push({}, "a3b0bnp3SlAsqPgmH8ZcB9Y", "storage", undefined); // Device storage: small strings saved on this phone or browser. WeChat uses wx.*StorageSync, a browser
      // localStorage. Only platform/ files may touch `wx.`; this is the only one that touches localStorage. Every call is guarded: where
      // neither exists (node tests, private browsing that throws), get returns null and set/remove do nothing.
      function wxApi() {
        return typeof wx !== 'undefined' && wx && typeof wx.getStorageSync === 'function' ? wx : null;
      }
      function local() {
        try {
          var s = globalThis.localStorage;
          return s || null;
        } catch (_unused) {
          return null;
        }
      }
      function get(key) {
        try {
          var w = wxApi();
          if (w) {
            var v = w.getStorageSync(key);
            return typeof v === 'string' && v !== '' ? v : null;
          }
          var s = local();
          return s ? s.getItem(key) : null;
        } catch (_unused2) {
          return null;
        }
      }
      function set(key, value) {
        try {
          var w = wxApi();
          if (w) {
            w.setStorageSync(key, value);
            return;
          }
          var s = local();
          if (s) s.setItem(key, value);
        } catch (_unused3) {
          // full or forbidden: the value is simply not kept
        }
      }
      function remove(key) {
        try {
          var w = wxApi();
          if (w) {
            w.removeStorageSync(key);
            return;
          }
          var s = local();
          if (s) s.removeItem(key);
        } catch (_unused4) {
          // nothing to do
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/targets.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "629dcTFYmdEaJBcb80PL0RI", "targets", undefined); // Balance targets: the win share each bot profile should reach per monster, and how long an average
      // player's fight should last. ALL are guesses (EricGame session's brief of 2026-12-08, in-between floors
      // filled in by an agent), not Eric's words. They assume a FRESH LEVEL-1 CHARACTER WITH NO UPGRADES (all three
      // MVP skills at rank 1, no perks); leveling (a later item) will shift them. Measured at the game's default
      // speed (BALANCE_SPEED, the fight page's default 0.5x): the bots' human times are real time, so at 0.5x they
      // are half as long in fight time. Checked by tests/balance-targets.test.ts and tools/balance.ts.
      /** Game speed the targets are measured at (the fight page's default, pages/fight/config.ts FIGHT_SPEED). */
      var BALANCE_SPEED = exports('BALANCE_SPEED', 0.5);

      /** Tolerances the balance test allows around each range (reduced fight count, any seed). */
      var TARGET_TOLERANCE = exports('TARGET_TOLERANCE', {
        winShare: 0.12,
        lengthMs: 8000
      });
      var WIN_TARGETS = exports('WIN_TARGETS', {
        // floor 1: beginner about 90 %+ (brief)
        mossRat: {
          win: {
            beginner: [0.9, 1],
            average: [0.97, 1],
            expert: [0.99, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floors 2-3: in between (agent)
        caveBat: {
          win: {
            beginner: [0.8, 0.97],
            average: [0.95, 1],
            expert: [0.99, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        caveGoblin: {
          win: {
            beginner: [0.7, 0.9],
            average: [0.92, 1],
            expert: [0.98, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floors 4-6: beginner about 50-70 %, average 85 %+ (brief)
        sporeToad: {
          win: {
            beginner: [0.5, 0.7],
            average: [0.85, 1],
            expert: [0.97, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        tunnelSpider: {
          win: {
            beginner: [0.5, 0.7],
            average: [0.85, 1],
            expert: [0.97, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        stoneGolem: {
          win: {
            beginner: [0.5, 0.7],
            average: [0.85, 1],
            expert: [0.95, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floors 7-8: in between (agent)
        hollowKnight: {
          win: {
            beginner: [0.3, 0.5],
            average: [0.7, 0.85],
            expert: [0.93, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        deepSerpent: {
          win: {
            beginner: [0.25, 0.45],
            average: [0.6, 0.75],
            expert: [0.92, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floor 9: beginner under 25 %, average about 50-60 %, expert 90 %+ (brief)
        abyssWraith: {
          win: {
            beginner: [0, 0.25],
            average: [0.5, 0.6],
            expert: [0.9, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floor 10 boss: average under 35 %, expert about 60-75 % (brief); fight 60-90 s
        mossgateWarden: {
          win: {
            beginner: [0, 0.1],
            average: [0, 0.35],
            expert: [0.6, 0.75]
          },
          length: {
            profile: 'expert',
            ms: [60000, 90000]
          }
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tune-panel.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './clipboard.ts', './config2.ts', './tune-store.ts', './tune-values.ts'], function (exports) {
  var _extends, _createClass, cclegacy, Color, Node, Layers, UITransform, Graphics, makeLabel, copyText, TUNE_LAYOUT, TUNE_SLIDERS, tuneValues, resetTuneValues, setTuneValue, defaultTuneValues, valueAtFraction, changesText, changedLines, formatValue, fractionOf, coreChanged;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      copyText = module.copyText;
    }, function (module) {
      TUNE_LAYOUT = module.TUNE_LAYOUT;
      TUNE_SLIDERS = module.TUNE_SLIDERS;
    }, function (module) {
      tuneValues = module.tuneValues;
      resetTuneValues = module.resetTuneValues;
      setTuneValue = module.setTuneValue;
    }, function (module) {
      defaultTuneValues = module.defaultTuneValues;
      valueAtFraction = module.valueAtFraction;
      changesText = module.changesText;
      changedLines = module.changedLines;
      formatValue = module.formatValue;
      fractionOf = module.fractionOf;
      coreChanged = module.coreChanged;
    }],
    execute: function () {
      cclegacy._RF.push({}, "918afTJ8LlP06IpQn3fJTyK", "tune-panel", undefined);
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var C_TEXT = rgba(235, 235, 240);
      var C_DIM = rgba(140, 140, 155);
      var C_GOLD = rgba(255, 215, 70);
      var BOTTOM = ['reset', 'copy', 'close'];
      var TunePanel = exports('TunePanel', /*#__PURE__*/function () {
        /**
         * @param halfW, halfH half the screen in design pixels.
         * @param onClose called after the panel closed, with the values it was opened with.
         */
        function TunePanel(parent, halfW, halfH, onClose) {
          var _this = this;
          this.buttonG = void 0;
          this.buttonLabel = void 0;
          this.panel = void 0;
          this.g = void 0;
          this.rowLabels = [];
          this.changesLabel = void 0;
          this.bottomLabels = [];
          /** Finger id -> what it went down on: a slider row, a bottom button, or nothing. */
          this.fingers = {};
          this.openedWith = null;
          this.notice = null;
          this.halfW = halfW;
          this.halfH = halfH;
          this.onClose = onClose;
          var btn = this.addNode(parent, 'tune-button');
          this.buttonG = btn.addComponent(Graphics);
          this.buttonLabel = makeLabel(btn, 'Tune', 26, TUNE_LAYOUT.buttonX, TUNE_LAYOUT.buttonY, C_TEXT);
          this.panel = this.addNode(parent, 'tune-panel');
          this.g = this.panel.addComponent(Graphics);
          makeLabel(this.panel, 'Tune the fight  (paused)', 34, 0, TUNE_LAYOUT.titleY, C_GOLD);
          TUNE_SLIDERS.forEach(function (_, i) {
            return _this.rowLabels.push(makeLabel(_this.panel, '', 22, 0, _this.rowY(i), C_TEXT));
          });
          this.changesLabel = makeLabel(this.panel, '', 19, 0, TUNE_LAYOUT.changesTopY, C_TEXT);
          this.changesLabel.node.getComponent(UITransform).setAnchorPoint(0.5, 1);
          BOTTOM.forEach(function (_, i) {
            return _this.bottomLabels.push(makeLabel(_this.panel, '', 28, _this.bottomX(i), TUNE_LAYOUT.buttonsY, C_TEXT));
          });
          this.panel.active = false;
          this.drawButton();
        }
        var _proto = TunePanel.prototype;
        /** True if (x, y) is on the "Tune" button. */
        _proto.buttonAt = function buttonAt(x, y) {
          return Math.abs(x - TUNE_LAYOUT.buttonX) <= TUNE_LAYOUT.buttonW / 2 && Math.abs(y - TUNE_LAYOUT.buttonY) <= TUNE_LAYOUT.buttonH / 2;
        };
        _proto.open = function open() {
          if (this.isOpen) return;
          this.openedWith = _extends({}, tuneValues());
          this.fingers = {};
          this.notice = null;
          this.panel.active = true;
          this.redraw();
        };
        _proto.close = function close() {
          if (!this.isOpen) return;
          this.panel.active = false;
          this.fingers = {};
          var was = this.openedWith || defaultTuneValues();
          this.openedWith = null;
          this.drawButton();
          this.onClose(was);
        }

        /** Real time passing (for the Copy notice). */;
        _proto.update = function update(realMs) {
          if (this.notice) {
            this.notice.leftMs -= realMs;
            if (this.notice.leftMs <= 0) {
              this.notice = null;
              if (this.isOpen) this.redraw();
            }
          }
        };
        _proto.down = function down(id, x, y) {
          var slider = this.sliderAt(x, y);
          this.fingers[id] = {
            slider: slider,
            button: slider < 0 ? this.bottomAt(x, y) : null
          };
          if (slider >= 0) this.drag(slider, x);
        };
        _proto.move = function move(id, x, _y) {
          var f = this.fingers[id];
          if (f && f.slider >= 0) this.drag(f.slider, x);
        };
        _proto.up = function up(id, x, y) {
          var f = this.fingers[id];
          delete this.fingers[id];
          if (!f || !f.button || this.bottomAt(x, y) !== f.button) return;
          if (f.button === 'reset') {
            resetTuneValues();
            this.redraw();
          } else if (f.button === 'copy') this.copy();else this.close();
        }

        // ---------------- actions ----------------
        ;

        _proto.drag = function drag(i, x) {
          var s = TUNE_SLIDERS[i];
          setTuneValue(s.key, valueAtFraction(s, (x + TUNE_LAYOUT.trackHalfW) / (2 * TUNE_LAYOUT.trackHalfW)));
          this.redraw();
        };
        _proto.copy = function copy() {
          var _this2 = this;
          copyText(changesText(tuneValues())).then(function (ok) {
            _this2.notice = {
              text: ok ? 'Copied' : "Can't copy here",
              leftMs: TUNE_LAYOUT.noticeMs
            };
            if (_this2.isOpen) _this2.redraw();
          });
        }

        // ---------------- hit tests ----------------
        ;

        _proto.rowY = function rowY(i) {
          return TUNE_LAYOUT.firstRowY - i * TUNE_LAYOUT.rowGap;
        };
        _proto.trackY = function trackY(i) {
          return this.rowY(i) - TUNE_LAYOUT.trackDy;
        };
        _proto.bottomX = function bottomX(i) {
          return (i - 1) * (TUNE_LAYOUT.bottomButtonW + TUNE_LAYOUT.bottomButtonGap);
        };
        _proto.sliderAt = function sliderAt(x, y) {
          if (Math.abs(x) > TUNE_LAYOUT.trackHalfW + TUNE_LAYOUT.knobRadius * 2) return -1;
          for (var i = 0; i < TUNE_SLIDERS.length; i++) if (Math.abs(y - this.trackY(i)) <= TUNE_LAYOUT.trackHitH / 2) return i;
          return -1;
        };
        _proto.bottomAt = function bottomAt(x, y) {
          for (var i = 0; i < BOTTOM.length; i++) {
            if (Math.abs(x - this.bottomX(i)) <= TUNE_LAYOUT.bottomButtonW / 2 && Math.abs(y - TUNE_LAYOUT.buttonsY) <= TUNE_LAYOUT.bottomButtonH / 2) return BOTTOM[i];
          }
          return null;
        }

        // ---------------- drawing ----------------
        ;

        _proto.drawButton = function drawButton() {
          var g = this.buttonG;
          g.clear();
          var changed = changedLines(tuneValues()).length > 0;
          g.fillColor = rgba(45, 45, 58);
          g.strokeColor = changed ? C_GOLD : rgba(110, 110, 130);
          g.lineWidth = changed ? 4 : 2;
          g.roundRect(TUNE_LAYOUT.buttonX - TUNE_LAYOUT.buttonW / 2, TUNE_LAYOUT.buttonY - TUNE_LAYOUT.buttonH / 2, TUNE_LAYOUT.buttonW, TUNE_LAYOUT.buttonH, 12);
          g.fill();
          g.stroke();
          this.buttonLabel.color = changed ? C_GOLD : C_TEXT;
        };
        _proto.redraw = function redraw() {
          var _this3 = this;
          var v = tuneValues();
          var d = defaultTuneValues();
          var g = this.g;
          g.clear();
          g.fillColor = rgba(10, 10, 16, 255); // fully opaque: nothing of the fight may show through
          g.rect(-this.halfW, -this.halfH, this.halfW * 2, this.halfH * 2);
          g.fill();
          TUNE_SLIDERS.forEach(function (s, i) {
            var changed = v[s.key] !== d[s.key];
            var label = _this3.rowLabels[i];
            label.string = s.name + ':  ' + formatValue(s, v[s.key]) + '   (default ' + formatValue(s, d[s.key]) + ')';
            label.color = changed ? C_GOLD : C_TEXT;
            var y = _this3.trackY(i);
            var x0 = -TUNE_LAYOUT.trackHalfW;
            var w = 2 * TUNE_LAYOUT.trackHalfW;
            var kx = x0 + Math.max(0, Math.min(1, fractionOf(s, v[s.key]))) * w;
            g.fillColor = rgba(50, 50, 64);
            g.roundRect(x0, y - 5, w, 10, 5);
            g.fill();
            g.fillColor = changed ? rgba(200, 160, 40) : rgba(90, 130, 200);
            if (kx > x0) {
              g.roundRect(x0, y - 5, kx - x0, 10, 5);
              g.fill();
            }
            // The default: a thin white tick across the track.
            var dx = x0 + Math.max(0, Math.min(1, fractionOf(s, d[s.key]))) * w;
            g.fillColor = rgba(235, 235, 240, 200);
            g.rect(dx - 2, y - 14, 4, 28);
            g.fill();
            g.fillColor = changed ? C_GOLD : rgba(220, 230, 255);
            g.strokeColor = rgba(20, 20, 30);
            g.lineWidth = 3;
            g.circle(kx, y, TUNE_LAYOUT.knobRadius);
            g.fill();
            g.stroke();
          });
          var lines = changedLines(v);
          var restart = this.openedWith !== null && coreChanged(this.openedWith, v);
          var header = 'Changed (name: default → value)' + (restart ? ', a new fight starts when you close:' : ':');
          this.changesLabel.string = lines.length ? header + '\n' + lines.join('\n') : 'Nothing changed: all values at default.' + (restart ? '\nA new fight starts when you close.' : '');
          this.changesLabel.color = lines.length ? C_TEXT : C_DIM;
          var texts = ['Reset all', this.notice ? this.notice.text : 'Copy', 'Close'];
          BOTTOM.forEach(function (b, i) {
            var x = _this3.bottomX(i);
            g.fillColor = rgba(50, 50, 66);
            g.strokeColor = b === 'close' ? C_GOLD : rgba(150, 150, 170);
            g.lineWidth = 4;
            g.roundRect(x - TUNE_LAYOUT.bottomButtonW / 2, TUNE_LAYOUT.buttonsY - TUNE_LAYOUT.bottomButtonH / 2, TUNE_LAYOUT.bottomButtonW, TUNE_LAYOUT.bottomButtonH, 16);
            g.fill();
            g.stroke();
            _this3.bottomLabels[i].string = texts[i];
          });
          this.drawButton();
        };
        _proto.addNode = function addNode(parent, name) {
          var n = new Node(name);
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(this.halfW * 2, this.halfH * 2);
          parent.addChild(n);
          return n;
        };
        _createClass(TunePanel, [{
          key: "isOpen",
          get: function get() {
            return this.panel.active;
          }
        }]);
        return TunePanel;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tune-store.ts", ['cc', './storage.ts', './tune-values.ts'], function (exports) {
  var cclegacy, storage, loadTuneValues, snapToSlider, sliderDef, saveTuneValues, defaultTuneValues;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      storage = module;
    }, function (module) {
      loadTuneValues = module.loadTuneValues;
      snapToSlider = module.snapToSlider;
      sliderDef = module.sliderDef;
      saveTuneValues = module.saveTuneValues;
      defaultTuneValues = module.defaultTuneValues;
    }],
    execute: function () {
      exports({
        resetTuneValues: resetTuneValues,
        setTuneValue: setTuneValue,
        tuneValues: tuneValues
      });
      cclegacy._RF.push({}, "ff534I2G9BGfaRGJXYSJWFU", "tune-store", undefined);
      var current = null;
      function tuneValues() {
        if (!current) current = loadTuneValues(storage);
        return current;
      }
      function setTuneValue(key, value) {
        var v = tuneValues();
        var snapped = snapToSlider(sliderDef(key), value);
        if (v[key] === snapped) return;
        v[key] = snapped;
        saveTuneValues(storage, v);
      }
      function resetTuneValues() {
        current = defaultTuneValues();
        saveTuneValues(storage, current);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tune-values.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './tuning.ts', './config.ts', './config2.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, DEFAULT_TUNING, FIGHT_SPEED, FIGHT_INPUT, TUNE_SLIDERS, TUNE_STORAGE_KEY;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DEFAULT_TUNING = module.DEFAULT_TUNING;
    }, function (module) {
      FIGHT_SPEED = module.FIGHT_SPEED;
      FIGHT_INPUT = module.FIGHT_INPUT;
    }, function (module) {
      TUNE_SLIDERS = module.TUNE_SLIDERS;
      TUNE_STORAGE_KEY = module.TUNE_STORAGE_KEY;
    }],
    execute: function () {
      exports({
        changedLines: changedLines,
        changesText: changesText,
        coreChanged: coreChanged,
        coreTuning: coreTuning,
        defaultTuneValues: defaultTuneValues,
        formatValue: formatValue,
        fractionOf: fractionOf,
        loadTuneValues: loadTuneValues,
        saveTuneValues: saveTuneValues,
        sliderDef: sliderDef,
        snapToSlider: snapToSlider,
        valueAtFraction: valueAtFraction
      });
      cclegacy._RF.push({}, "c3416saSglPpp/mw4NS9O6n", "tune-values", undefined);
      function defaultTuneValues() {
        return {
          gameSpeed: FIGHT_SPEED["default"],
          monsterWindupScale: DEFAULT_TUNING.monsterWindupScale,
          monsterHoldMs: DEFAULT_TUNING.monsterHoldMs,
          monsterStrikeMs: DEFAULT_TUNING.monsterStrikeMs,
          monsterGapScale: DEFAULT_TUNING.monsterGapScale,
          playerStrikeGapMs: DEFAULT_TUNING.playerStrikeGapMs,
          parryWindowMs: DEFAULT_TUNING.parryWindowMs,
          blockStaminaCost: DEFAULT_TUNING.blockStaminaCost,
          playerDamageScale: DEFAULT_TUNING.playerDamageScale,
          monsterDamageScale: DEFAULT_TUNING.monsterDamageScale,
          parryStaggerMs: DEFAULT_TUNING.parryStaggerMs,
          staminaRegenScale: DEFAULT_TUNING.staminaRegenScale,
          swipeMinDist: FIGHT_INPUT.swipeMinDist,
          holdMs: FIGHT_INPUT.holdMs
        };
      }
      function sliderDef(key) {
        var s = TUNE_SLIDERS.find(function (d) {
          return d.key === key;
        });
        if (!s) throw new Error('unknown tune key: ' + key);
        return s;
      }

      /** The value inside the slider's range, on its step (counted from min), without float dust. */
      function snapToSlider(s, v) {
        if (!isFinite(v)) return s.min;
        var clamped = Math.max(s.min, Math.min(s.max, v));
        var n = Math.round((clamped - s.min) / s.step);
        return Math.min(s.max, Number((s.min + n * s.step).toFixed(6)));
      }

      /** Value of a slider at a fraction 0..1 of its track. */
      function valueAtFraction(s, frac) {
        return snapToSlider(s, s.min + Math.max(0, Math.min(1, frac)) * (s.max - s.min));
      }
      function fractionOf(s, v) {
        return (v - s.min) / (s.max - s.min);
      }
      function formatValue(s, v) {
        if (s.unit === 'x') return v.toFixed(2) + 'x';
        if (s.unit === 'ms') return Math.round(v) + ' ms';
        if (s.unit === 'px') return Math.round(v) + ' px';
        return String(Math.round(v * 100) / 100);
      }

      /** One line per changed value, in slider order: "Parry window: 300 ms → 450 ms". */
      function changedLines(values) {
        var d = defaultTuneValues();
        var out = [];
        for (var _iterator = _createForOfIteratorHelperLoose(TUNE_SLIDERS), _step; !(_step = _iterator()).done;) {
          var s = _step.value;
          if (values[s.key] !== d[s.key]) out.push(s.name + ': ' + formatValue(s, d[s.key]) + ' → ' + formatValue(s, values[s.key]));
        }
        return out;
      }

      /** The text the Copy button puts on the clipboard. */
      function changesText(values) {
        var lines = changedLines(values);
        return lines.length ? 'Karaya tuning changes:\n' + lines.join('\n') : 'Karaya tuning: all values at default.';
      }

      /** The core's part of the values, for createFight({ tuning }). */
      function coreTuning(values) {
        return {
          monsterWindupScale: values.monsterWindupScale,
          monsterHoldMs: values.monsterHoldMs,
          monsterStrikeMs: values.monsterStrikeMs,
          monsterGapScale: values.monsterGapScale,
          playerStrikeGapMs: values.playerStrikeGapMs,
          parryWindowMs: values.parryWindowMs,
          blockStaminaCost: values.blockStaminaCost,
          playerDamageScale: values.playerDamageScale,
          monsterDamageScale: values.monsterDamageScale,
          parryStaggerMs: values.parryStaggerMs,
          staminaRegenScale: values.staminaRegenScale
        };
      }

      /** True if any core value differs between a and b (the fight must restart to use them). */
      function coreChanged(a, b) {
        return TUNE_SLIDERS.some(function (s) {
          return s.target === 'core' && a[s.key] !== b[s.key];
        });
      }

      /** Saved values on top of the defaults; unknown keys, non-numbers and broken JSON are ignored. */
      function loadTuneValues(storage) {
        var values = defaultTuneValues();
        var raw = storage.get(TUNE_STORAGE_KEY);
        if (!raw) return values;
        var saved;
        try {
          saved = JSON.parse(raw);
        } catch (_unused) {
          return values;
        }
        if (!saved || typeof saved !== 'object') return values;
        for (var _iterator2 = _createForOfIteratorHelperLoose(TUNE_SLIDERS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          var v = saved[s.key];
          if (typeof v === 'number' && isFinite(v)) values[s.key] = snapToSlider(s, v);
        }
        return values;
      }

      /** Saves only the changed values; nothing changed = the saved entry is removed. */
      function saveTuneValues(storage, values) {
        var d = defaultTuneValues();
        var changed = {};
        for (var _iterator3 = _createForOfIteratorHelperLoose(TUNE_SLIDERS), _step3; !(_step3 = _iterator3()).done;) {
          var s = _step3.value;
          if (values[s.key] !== d[s.key]) changed[s.key] = values[s.key];
        }
        if (Object.keys(changed).length === 0) storage.remove(TUNE_STORAGE_KEY);else storage.set(TUNE_STORAGE_KEY, JSON.stringify(changed));
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tuning.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat.ts'], function (exports) {
  var _extends, cclegacy, MONSTER_TIMING, PLAYER_TIMING, COMBAT;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MONSTER_TIMING = module.MONSTER_TIMING;
      PLAYER_TIMING = module.PLAYER_TIMING;
      COMBAT = module.COMBAT;
    }],
    execute: function () {
      exports('resolveTuning', resolveTuning);
      cclegacy._RF.push({}, "cff69GEg5xEToXBeisEy0Rj", "tuning", undefined); // Default feel numbers of a fight: exactly today's values from data/combat.ts (scales are 1). The tune
      var DEFAULT_TUNING = exports('DEFAULT_TUNING', Object.freeze({
        monsterWindupScale: 1,
        monsterHoldMs: MONSTER_TIMING.holdMs,
        monsterStrikeMs: MONSTER_TIMING.strikeMs,
        monsterGapScale: 1,
        playerStrikeGapMs: PLAYER_TIMING.strikeGapMs,
        parryWindowMs: COMBAT.parryWindowMs,
        blockStaminaCost: COMBAT.staminaCost.blockPerHit,
        playerDamageScale: 1,
        monsterDamageScale: 1,
        parryStaggerMs: COMBAT.parryStaggerMs,
        staminaRegenScale: 1
      }));

      /** A full tuning: the defaults with the given values on top (unknown keys and non-numbers are ignored). */
      function resolveTuning(t) {
        var out = _extends({}, DEFAULT_TUNING);
        if (!t) return out;
        for (var _i = 0, _arr = Object.keys(out); _i < _arr.length; _i++) {
          var k = _arr[_i];
          var v = t[k];
          if (typeof v === 'number' && isFinite(v)) out[k] = v;
        }
        return out;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/types.ts", ['cc'], function () {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "83ccc9Xvc5CI7s+yfdjLGxy", "types", undefined); // Shared types of the combat core. Plain data only: a FightState can be copied with
      // JSON.parse(JSON.stringify(state)) and compared the same way.
      /** The 8 swipe directions, as compass points on the player's screen (N = up, W = left). */
      /** A combat input: one of the 8 directions or the centre ('C' = stab). */
      /** What the page sends. Block is held: blockStart when the finger goes down, blockStop when it lifts. */
      // ---- data shapes (values live in data/*.ts) ----
      /**
       * How a monster attack may be answered. 'normal': block, parry or dodge. 'unblockable': only a dodge avoids
       * it (a held block does nothing, a parry is impossible). 'parryOnly': only a parry stops it (a plain block
       * is broken, a dodge does not get far enough).
       */
      /**
       * One monster attack. Timing (Eric, 2026-12-08): the monster holds the pose (the tell) for the hold time,
       * then strikes (the strike time); the hit lands at the end of the strike. Hold and strike are the fight's
       * tuning values (data/combat.ts MONSTER_TIMING) x this attack's scales.
       */
      /** How the monster fights in one stage (a boss has two; others one). */
      /**
       * Feel numbers a fight is created with (values in data/tuning.ts; the tune panel changes them). They are
       * copied into FightState.tuning, so replay = seed + tuning + commands. Defaults reproduce the data files.
       */
      // ---- state ----
      // ---- events ----
      /** One recorded step, for replays: what step() was called with. */
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/whats-new-text.ts", ['cc', './changes.ts'], function (exports) {
  var cclegacy, CHANGES;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CHANGES = module.CHANGES;
    }],
    execute: function () {
      exports({
        currentBuild: currentBuild,
        entryHeader: entryHeader,
        pageEntries: pageEntries,
        recentChanges: recentChanges,
        shortDate: shortDate,
        stampText: stampText
      });
      cclegacy._RF.push({}, "c030fWcG09FJJolb6t6HahC", "whats-new-text", undefined);

      /** How many changes the panel lists (newest first). */
      var WHATS_NEW_COUNT = exports('WHATS_NEW_COUNT', 8);

      /** Layout in design pixels (screen 750 x 1334, origin at the centre, y up). Agent's choices. */
      var WHATS_NEW_LAYOUT = exports('WHATS_NEW_LAYOUT', {
        /** The bottom row of every page: the stamp text (left) and the "What's new" button (right). */
        rowY: -638,
        stampX: -130,
        stampFont: 20,
        buttonX: 250,
        buttonW: 200,
        buttonH: 48,
        buttonFont: 22,
        /** The panel: title, list area (top and bottom edge), text width, gaps, bottom buttons. */
        titleY: 610,
        listTopY: 550,
        listBottomY: -530,
        textW: 640,
        textFont: 24,
        headerGap: 6,
        entryGap: 30,
        buttonsY: -590,
        bottomButtonW: 210,
        bottomButtonH: 80,
        bottomButtonGap: 20
      });

      /** 'YYYY-MM-DD HH:MM' -> 'MM-DD HH:MM'. Anything else is shown as it is. */
      function shortDate(date) {
        var m = /^\d{4}-(\d{2}-\d{2} \d{2}:\d{2})$/.exec(date);
        return m ? m[1] : date;
      }

      /** The newest entry: the build being played. */
      function currentBuild(changes) {
        if (changes === void 0) {
          changes = CHANGES;
        }
        return changes[0];
      }

      /** "Karaya build 4 · 12-08 20:30 PT" */
      function stampText(changes) {
        if (changes === void 0) {
          changes = CHANGES;
        }
        var b = currentBuild(changes);
        return b ? 'Karaya build ' + b.build + ' · ' + shortDate(b.date) + ' PT' : 'Karaya';
      }

      /** The changes the panel shows, newest first. */
      function recentChanges(changes, count) {
        if (changes === void 0) {
          changes = CHANGES;
        }
        if (count === void 0) {
          count = WHATS_NEW_COUNT;
        }
        return changes.slice(0, count);
      }

      /** The header line of one entry in the panel: "Build 4 · 12-08 20:30". */
      function entryHeader(e) {
        return 'Build ' + e.build + ' · ' + shortDate(e.date);
      }

      /**
       * Splits entries of the given heights into pages that fit `available` pixels, with `gap` between entries.
       * An entry taller than a whole page gets a page of its own. Returns the entry indexes of each page.
       */
      function pageEntries(heights, available, gap) {
        var pages = [];
        var page = [];
        var used = 0;
        heights.forEach(function (h, i) {
          var need = page.length ? used + gap + h : h;
          if (page.length && need > available) {
            pages.push(page);
            page = [i];
            used = h;
          } else {
            page.push(i);
            used = need;
          }
        });
        if (page.length) pages.push(page);
        return pages;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/whats-new.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './whats-new-text.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, HorizontalTextAlignment, Label, UITransform, Node, Layers, Graphics, makeLabel, WHATS_NEW_LAYOUT, pageEntries, stampText, recentChanges, entryHeader;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      HorizontalTextAlignment = module.HorizontalTextAlignment;
      Label = module.Label;
      UITransform = module.UITransform;
      Node = module.Node;
      Layers = module.Layers;
      Graphics = module.Graphics;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      WHATS_NEW_LAYOUT = module.WHATS_NEW_LAYOUT;
      pageEntries = module.pageEntries;
      stampText = module.stampText;
      recentChanges = module.recentChanges;
      entryHeader = module.entryHeader;
    }],
    execute: function () {
      cclegacy._RF.push({}, "41b844XxgdCe4K2t3ITT+QG", "whats-new", undefined);
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var C_TEXT = rgba(235, 235, 240);
      var C_DIM = rgba(140, 140, 155);
      var C_FAINT = rgba(80, 80, 95);
      var C_GOLD = rgba(255, 215, 70);
      var BOTTOM = ['newer', 'older', 'close'];
      var WhatsNew = exports('WhatsNew', /*#__PURE__*/function () {
        /** @param halfW, halfH half the screen in design pixels. */
        function WhatsNew(parent, halfW, halfH) {
          var _this = this;
          this.buttonG = void 0;
          this.panel = void 0;
          this.g = void 0;
          this.pageLabel = void 0;
          this.headers = [];
          this.bodies = [];
          this.bottomLabels = [];
          this.pages = null;
          this.pageIndex = 0;
          /** Finger id -> the bottom button it went down on (or null). */
          this.fingers = {};
          this.halfW = halfW;
          this.halfH = halfH;
          var row = this.addNode(parent, 'whats-new-row');
          this.buttonG = row.addComponent(Graphics);
          makeLabel(row, stampText(), WHATS_NEW_LAYOUT.stampFont, WHATS_NEW_LAYOUT.stampX, WHATS_NEW_LAYOUT.rowY, C_DIM);
          makeLabel(row, "What's new", WHATS_NEW_LAYOUT.buttonFont, WHATS_NEW_LAYOUT.buttonX, WHATS_NEW_LAYOUT.rowY, C_TEXT);
          this.drawButton();
          this.panel = this.addNode(parent, 'whats-new-panel');
          this.g = this.panel.addComponent(Graphics);
          makeLabel(this.panel, "What's new  (paused)", 34, 0, WHATS_NEW_LAYOUT.titleY, C_GOLD);
          this.pageLabel = makeLabel(this.panel, '', 20, 0, WHATS_NEW_LAYOUT.titleY - 36, C_DIM);
          for (var _iterator = _createForOfIteratorHelperLoose(recentChanges()), _step; !(_step = _iterator()).done;) {
            var e = _step.value;
            this.headers.push(this.wrapped(entryHeader(e), C_GOLD));
            this.bodies.push(this.wrapped(e.text, C_TEXT));
          }
          BOTTOM.forEach(function (_, i) {
            return _this.bottomLabels.push(makeLabel(_this.panel, '', 28, _this.bottomX(i), WHATS_NEW_LAYOUT.buttonsY, C_TEXT));
          });
          this.panel.active = false;
        }
        var _proto = WhatsNew.prototype;
        /** True if (x, y) is on the "What's new" button. */
        _proto.buttonAt = function buttonAt(x, y) {
          return Math.abs(x - WHATS_NEW_LAYOUT.buttonX) <= WHATS_NEW_LAYOUT.buttonW / 2 && Math.abs(y - WHATS_NEW_LAYOUT.rowY) <= WHATS_NEW_LAYOUT.buttonH / 2;
        };
        _proto.open = function open() {
          if (this.isOpen) return;
          this.fingers = {};
          this.pageIndex = 0;
          // On top of everything the page drew, including panels made after this one.
          var parent = this.panel.parent;
          if (parent) this.panel.setSiblingIndex(parent.children.length - 1);
          this.panel.active = true;
          if (!this.pages) this.pages = this.measurePages();
          this.redraw();
        };
        _proto.close = function close() {
          if (!this.isOpen) return;
          this.panel.active = false;
          this.fingers = {};
        };
        _proto.down = function down(id, x, y) {
          this.fingers[id] = this.bottomAt(x, y);
        };
        _proto.up = function up(id, x, y) {
          var b = this.fingers[id];
          delete this.fingers[id];
          if (!b || this.bottomAt(x, y) !== b) return;
          var n = this.pages ? this.pages.length : 1;
          if (b === 'newer' && this.pageIndex > 0) {
            this.pageIndex--;
            this.redraw();
          } else if (b === 'older' && this.pageIndex < n - 1) {
            this.pageIndex++;
            this.redraw();
          } else if (b === 'close') this.close();
        }

        // ---------------- layout ----------------
        ;

        _proto.wrapped = function wrapped(text, color) {
          var l = makeLabel(this.panel, text, WHATS_NEW_LAYOUT.textFont, 0, 0, color);
          l.horizontalAlign = HorizontalTextAlignment.LEFT;
          l.enableWrapText = true;
          l.overflow = Label.Overflow.RESIZE_HEIGHT;
          var t = l.node.getComponent(UITransform);
          t.setAnchorPoint(0.5, 1);
          t.width = WHATS_NEW_LAYOUT.textW;
          return l;
        };
        _proto.heightOf = function heightOf(l) {
          l.updateRenderData(true);
          return l.node.getComponent(UITransform).height;
        };
        _proto.entryHeight = function entryHeight(i) {
          return this.heightOf(this.headers[i]) + WHATS_NEW_LAYOUT.headerGap + this.heightOf(this.bodies[i]);
        };
        _proto.measurePages = function measurePages() {
          var _this2 = this;
          var heights = this.headers.map(function (_, i) {
            return _this2.entryHeight(i);
          });
          return pageEntries(heights, WHATS_NEW_LAYOUT.listTopY - WHATS_NEW_LAYOUT.listBottomY, WHATS_NEW_LAYOUT.entryGap);
        }

        // ---------------- hit tests ----------------
        ;

        _proto.bottomX = function bottomX(i) {
          return (i - 1) * (WHATS_NEW_LAYOUT.bottomButtonW + WHATS_NEW_LAYOUT.bottomButtonGap);
        };
        _proto.bottomAt = function bottomAt(x, y) {
          for (var i = 0; i < BOTTOM.length; i++) {
            if (Math.abs(x - this.bottomX(i)) <= WHATS_NEW_LAYOUT.bottomButtonW / 2 && Math.abs(y - WHATS_NEW_LAYOUT.buttonsY) <= WHATS_NEW_LAYOUT.bottomButtonH / 2) return BOTTOM[i];
          }
          return null;
        }

        // ---------------- drawing ----------------
        ;

        _proto.drawButton = function drawButton() {
          var g = this.buttonG;
          g.clear();
          g.fillColor = rgba(45, 45, 58);
          g.strokeColor = rgba(110, 110, 130);
          g.lineWidth = 2;
          g.roundRect(WHATS_NEW_LAYOUT.buttonX - WHATS_NEW_LAYOUT.buttonW / 2, WHATS_NEW_LAYOUT.rowY - WHATS_NEW_LAYOUT.buttonH / 2, WHATS_NEW_LAYOUT.buttonW, WHATS_NEW_LAYOUT.buttonH, 12);
          g.fill();
          g.stroke();
        };
        _proto.redraw = function redraw() {
          var _this3 = this;
          var pages = this.pages || [[]];
          var shown = pages[this.pageIndex] || [];
          var g = this.g;
          g.clear();
          // Fully opaque: nothing of the page behind may show through.
          g.fillColor = rgba(10, 10, 16, 255);
          g.rect(-this.halfW, -this.halfH, this.halfW * 2, this.halfH * 2);
          g.fill();
          this.pageLabel.string = pages.length > 1 ? 'Newest first · page ' + (this.pageIndex + 1) + ' of ' + pages.length : 'Newest first';
          this.headers.forEach(function (h, i) {
            h.node.active = false;
            _this3.bodies[i].node.active = false;
          });
          var y = WHATS_NEW_LAYOUT.listTopY;
          for (var _iterator2 = _createForOfIteratorHelperLoose(shown), _step2; !(_step2 = _iterator2()).done;) {
            var i = _step2.value;
            var h = this.headers[i],
              b = this.bodies[i];
            h.node.active = true;
            b.node.active = true;
            h.node.setPosition(0, y, 0);
            y -= this.heightOf(h) + WHATS_NEW_LAYOUT.headerGap;
            b.node.setPosition(0, y, 0);
            y -= this.heightOf(b) + WHATS_NEW_LAYOUT.entryGap;
          }
          var can = {
            newer: this.pageIndex > 0,
            older: this.pageIndex < pages.length - 1,
            close: true
          };
          var texts = {
            newer: 'Newer',
            older: 'Older',
            close: 'Close'
          };
          BOTTOM.forEach(function (b, i) {
            var x = _this3.bottomX(i);
            g.fillColor = rgba(50, 50, 66);
            g.strokeColor = b === 'close' ? C_GOLD : can[b] ? rgba(150, 150, 170) : C_FAINT;
            g.lineWidth = 4;
            g.roundRect(x - WHATS_NEW_LAYOUT.bottomButtonW / 2, WHATS_NEW_LAYOUT.buttonsY - WHATS_NEW_LAYOUT.bottomButtonH / 2, WHATS_NEW_LAYOUT.bottomButtonW, WHATS_NEW_LAYOUT.bottomButtonH, 16);
            g.fill();
            g.stroke();
            _this3.bottomLabels[i].string = texts[b];
            _this3.bottomLabels[i].color = can[b] ? C_TEXT : C_FAINT;
          });
        };
        _proto.addNode = function addNode(parent, name) {
          var n = new Node(name);
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(this.halfW * 2, this.halfH * 2);
          parent.addChild(n);
          return n;
        };
        _createClass(WhatsNew, [{
          key: "isOpen",
          get: function get() {
            return this.panel.active;
          }
        }]);
        return WhatsNew;
      }());
      cclegacy._RF.pop();
    }
  };
});

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});