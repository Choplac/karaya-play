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
            case 'bleedHit':
              {
                // A skill's bleed counts as that skill's damage.
                var _src = 'skill:' + e.skillId;
                a.bySource[_src] = (a.bySource[_src] || 0) + e.damage;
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
                speed: opts.speed,
                skillRanks: opts.skillRanks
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
  var _extends, _createForOfIteratorHelperLoose, cclegacy, createFight, nextTimerMs, step, comboWindowMs, skillUsable, botProfile, BOT_HUMAN, COMBAT, SKILLS, seedRng, nextRandom;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      createFight = module.createFight;
      nextTimerMs = module.nextTimerMs;
      step = module.step;
      comboWindowMs = module.comboWindowMs;
      skillUsable = module.skillUsable;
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
            hpShare: f.monster.maxHp > 0 ? f.monster.hp / f.monster.maxHp : 0,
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

      /** For a bot that plays skills sensibly: is this skill worth starting now? */
      function sensible(s, v, f) {
        var k = s.strike;
        var fx = s.effects || {};
        var hitSide = s.combo[s.combo.length - 1];
        var opensItself = !!fx.guardStrip || !!k.allSides || k.ignoresGuardOnHitSide;
        // A guard strip or a stance (Iron Wall) started during a stagger still lasts after it: no check for them.
        if (k.hits > 0 && !opensItself && v.monster.guard.indexOf(hitSide) >= 0) return false;
        if (k.execute) {
          var rank = Math.min(s.maxRank, f.player.skillRanks[s.id] || 0);
          if (v.monster.hpShare > k.execute.belowHpShare + k.execute.belowHpSharePerRank * (rank - 1)) return false;
        }
        return true;
      }

      /** Maybe starts a skill: only skills the fighter knows and can use now, picked by the profile's weights. */
      function chooseSkill(b, v, f) {
        var prof = b.profile;
        var p = prof.skills.useWhenStaggered;
        var use = v.monster.staggered ? p : prof.skills.useInNeutral;
        if (!chance(b, use)) return null;
        var budget = v.player.stamina - prof.attack.staminaReserve;
        var options = [];
        var weights = [];
        var total = 0;
        for (var _iterator2 = _createForOfIteratorHelperLoose(SKILLS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          var w = prof.skills.weights[s.id] || 0;
          if (!(w > 0) || !skillUsable(f, s)) continue;
          if (comboCost(s) > budget) continue;
          if (prof.skills.checksGuard && !sensible(s, v, f)) continue;
          options.push(s);
          weights.push(w);
          total += w;
        }
        if (options.length === 0) return null;
        if (options.length === 1) return options[0];
        var r = nextRandom(b) * total;
        for (var i = 0; i < options.length; i++) if ((r -= weights[i]) < 0) return options[i];
        return options[options.length - 1];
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
          var late = now - b.comboStartedAtMs > comboWindowMs(f) - BOT_HUMAN.comboSafetyMs;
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
            wakeAtMs: now,
            skillId: s.id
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

      /** One whole fight played by a bot. Deterministic from the options. */
      function runBotFight(opts) {
        var fightOptions = _extends({}, opts.extra || {}, {
          seed: opts.seed,
          monsterId: opts.monsterId
        });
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
            var rec = {
              atMs: now,
              command: d.command,
              answersTellAtMs: d.answersTellAtMs,
              why: d.why,
              followsFeintAtMs: (_d$followsFeintAtMs = d.followsFeintAtMs) != null ? _d$followsFeintAtMs : null
            };
            if (d.skillId) rec.skillId = d.skillId;
            bot.log.push(rec);
            bot.nextGestureAtMs = now + gestureGapMs(bot);
          }
          var next = Math.min(d.command ? bot.nextGestureAtMs : d.wakeAtMs, nextTimerMs(fight), nextPerceptionMs(bot), maxMs);
          if (!(next > now)) next = now + 1;
          var out = step(fight, commands, next - now);
          log.push({
            dtMs: next - now,
            commands: commands
          });
          for (var _iterator3 = _createForOfIteratorHelperLoose(out), _step3; !(_step3 = _iterator3()).done;) {
            var e = _step3.value;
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
            // Mostly the easy one (three taps); the swipe combos now and then.
            weights: {
              piercingThrust: 1,
              crossCut: 0.1,
              risingMoon: 0.1,
              shieldBreaker: 0.1,
              whirlwind: 0.2,
              bleedingEdge: 0.1,
              ironWall: 0.1,
              arcaneBlade: 0.1,
              executioner: 0.1,
              abyssBreaker: 0.2
            },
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
            // Mostly the three taps; the swipe combos sometimes (tuned so the three MVP skills play as before).
            weights: {
              piercingThrust: 1,
              risingMoon: 0.25,
              crossCut: 0.15,
              shieldBreaker: 0.3,
              whirlwind: 0.3,
              bleedingEdge: 0.3,
              ironWall: 0.2,
              arcaneBlade: 0.3,
              executioner: 0.3,
              abyssBreaker: 0.5
            },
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
            // Prefers the stun and the big single hits; uses everything it knows.
            weights: {
              risingMoon: 6,
              piercingThrust: 1,
              crossCut: 1,
              shieldBreaker: 1,
              whirlwind: 1,
              bleedingEdge: 1,
              ironWall: 0.5,
              arcaneBlade: 1,
              executioner: 6,
              abyssBreaker: 6
            },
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
        build: 8,
        date: '2026-12-08 20:45',
        text: 'All ten skills work in fights now: Shield Breaker opens the guard, Whirlwind hits all sides, Bleeding Edge bleeds, Iron Wall blocks all for 3 s, and more. Every learned skill can be upgraded.'
      }, {
        build: 7,
        date: '2026-12-08 20:45',
        text: 'A real start: make your character (5 races), climb the Abyss floor by floor, earn EXP and gold, level up, spend points, learn skills. Lose and retry the floor with your EXP. Your game is saved.'
      }, {
        build: 6,
        date: '2026-12-08 20:45',
        text: 'Thin lines with arrows replace the circles; the attack line flashes red. Monsters swing claws, wings or weapons from the attack side. You are at the bottom with a sword that swings, blocks and flinches.'
      }, {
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
        addGold: addGold,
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

      /** Control characters (line breaks, tabs...): never allowed in a name. */
      var CONTROL_CHARS = /[\u0000-\u001F\u007F-\u009F]/;
      /** Characters that draw nothing: spaces, zero-width marks, direction marks, fillers, variation selectors. */
      var INVISIBLE_CHARS = /[\s\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFE00-\uFE0F\uFEFF\uFFA0\uFFF0-\uFFFB]/g;

      /** The name trimmed, or null if it is empty, too long, has a control character or nothing visible. */
      function cleanName(name) {
        if (typeof name !== 'string') return null;
        var n = name.trim();
        if (n.length < 1 || Array.from(n).length > CHARACTER.nameMaxLength) return null;
        if (CONTROL_CHARS.test(n)) return null;
        if (n.replace(INVISIBLE_CHARS, '').length === 0) return null;
        return n;
      }
      function validIndex(v, count) {
        return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < count;
      }

      /** A new level-1 character, or the first thing wrong with the choices. */
      function createCharacter(choices) {
        var name = cleanName(choices.name);
        if (name === null) return fail('name must be 1 to ' + CHARACTER.nameMaxLength + ' characters, at least one visible');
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
          highestFloorCleared: 0,
          gold: 0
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

      /** Adds gold (a whole number >= 0; negative or broken amounts add nothing), up to CHARACTER.goldMax. */
      function addGold(c, amount) {
        var out = copyCharacter(c);
        var n = Number.isFinite(amount) && amount > 0 ? Math.floor(amount) : 0;
        out.gold = Math.min(CHARACTER.goldMax, out.gold + n);
        return out;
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

      /** Everything about the character that a fight uses; createFight reads every key (poisonImmune has no
       * monster to act against yet; strikeGapMs is for display). */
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
          poisonImmune: race.poisonImmune,
          coldDamageTakenScale: race.coldDamageTakenScale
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
          perkText: '+10% EXP and gold from all sources',
          weaknessText: 'No special resistances',
          styleText: 'All-rounder, best for beginners',
          xpScale: 1.1,
          goldScale: 1.1
        }),
        orc: _extends({}, PLAIN, {
          id: 'orc',
          name: 'Orc',
          perkText: '+15% max HP; "Rage": +damage when below 30% HP',
          weaknessText: '-10% stamina regen',
          styleText: 'Heavy hitter, tanky',
          maxHpScale: 1.15,
          rageBelowHpShare: 0.3,
          rageDamageBonus: 0.2 /* agent */,
          staminaRegenScale: 0.9
        }),
        elf: _extends({}, PLAIN, {
          id: 'elf',
          name: 'Elf',
          perkText: '+10% dodge window; faster magic recharge',
          weaknessText: '-10% max HP',
          styleText: 'Fast, precise, magic',
          dodgeScale: 1.1,
          magicRechargeScale: 0.9 /* agent */,
          maxHpScale: 0.9
        }),
        lizardfolk: _extends({}, PLAIN, {
          id: 'lizardfolk',
          name: 'Lizardfolk',
          perkText: 'Immune to poison; slow HP regen in combat',
          weaknessText: 'Takes more damage on cold floors',
          styleText: 'Survivor, long runs',
          poisonImmune: true,
          combatHpRegenPerSec: 0.5 /* agent */,
          coldDamageTakenScale: 1.15 /* agent */
        }),

        dwarf: _extends({}, PLAIN, {
          id: 'dwarf',
          name: 'Dwarf',
          perkText: '+15% armor; +20% treasure/material find',
          weaknessText: 'Slower dodge',
          styleText: 'Defensive, treasure hunter',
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
        skillMaxRank: 5,
        /** Most gold a save may hold (agent: a ceiling so a broken save cannot hold absurd numbers). */
        goldMax: 999999999
      });

      /** outline section 3.3: each skill, the level it unlocks at (rank 1, free), and the table's words for the
       * character page. Ids of the first three match data/skills.ts (the only ones a fight knows yet). */
      var SKILL_UNLOCKS = exports('SKILL_UNLOCKS', [{
        id: 'crossCut',
        level: 3,
        name: 'Cross Cut',
        combo: '← → ↓',
        effect: 'Heavy slash, ignores 1 guard direction',
        upgrade: '+15% damage/rank'
      }, {
        id: 'piercingThrust',
        level: 5,
        name: 'Piercing Thrust',
        combo: '● ● ●',
        effect: '3 fast stabs, high crit',
        upgrade: '+5% crit/rank'
      }, {
        id: 'risingMoon',
        level: 8,
        name: 'Rising Moon',
        combo: '↙ ↘ ↑',
        effect: 'Launch strike, stuns 1 s',
        upgrade: '+0.3 s stun/rank'
      }, {
        id: 'shieldBreaker',
        level: 12,
        name: 'Shield Breaker',
        combo: '↑ ↑ ↓',
        effect: 'Removes 2 guard directions for 3 s',
        upgrade: '+1 s/rank'
      }, {
        id: 'whirlwind',
        level: 18,
        name: 'Whirlwind',
        combo: '← ↑ →',
        effect: 'Hits all 8 sides at once',
        upgrade: '+10% damage/rank'
      }, {
        id: 'bleedingEdge',
        level: 25,
        name: 'Bleeding Edge',
        combo: '↗ ↙ ●',
        effect: 'Bleed damage over 5 s',
        upgrade: '+bleed/rank'
      }, {
        id: 'ironWall',
        level: 30,
        name: 'Iron Wall',
        combo: '↓ ↓ ●',
        effect: '3 s perfect block on all sides',
        upgrade: '+0.5 s/rank'
      }, {
        id: 'arcaneBlade',
        level: 40,
        name: 'Arcane Blade',
        combo: '↖ ↗ ●',
        effect: 'Magic damage (scales with INT)',
        upgrade: '+INT scaling'
      }, {
        id: 'executioner',
        level: 60,
        name: 'Executioner',
        combo: '↓ ● ↑',
        effect: 'Huge damage to enemies below 25% HP',
        upgrade: '+threshold'
      }, {
        id: 'abyssBreaker',
        level: 90,
        name: 'Abyss Breaker',
        combo: '← → ●',
        effect: 'Ultimate: big damage, 1 per fight',
        upgrade: '+damage'
      }]);

      /**
       * Perks are bought with perk points (the same points that raise skill ranks, outline 3.3). What each perk
       * does in a fight, its max rank and its numbers live with combat: PERKS in data/combat.ts (Quick Hands,
       * Eric 2026-12-08: "he can upgrade his perks" to shorten the strike gap). Here only the price.
       */
      var PERK_COST_PER_RANK = exports('PERK_COST_PER_RANK', 1); // agent

      /** Save format version written by core/save.ts. Raise it with a migration when the Character shape changes.
       * 1: first; 2: gold (2026-12-08). */
      var SAVE_VERSION = exports('SAVE_VERSION', 2);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/charsheet-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './combat2.ts', './character2.ts', './combat.ts', './skills.ts', './tuning.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, toFightOptions, PERK_IDS, spendStat, buyPerk, upgradeSkill, playerStrikeGapMs, STAT_IDS, PERK_COST_PER_RANK, CHARACTER, SKILL_UNLOCKS, PERKS, SKILLS, DEFAULT_TUNING;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      toFightOptions = module.toFightOptions;
      PERK_IDS = module.PERK_IDS;
      spendStat = module.spendStat;
      buyPerk = module.buyPerk;
      upgradeSkill = module.upgradeSkill;
    }, function (module) {
      playerStrikeGapMs = module.playerStrikeGapMs;
    }, function (module) {
      STAT_IDS = module.STAT_IDS;
      PERK_COST_PER_RANK = module.PERK_COST_PER_RANK;
      CHARACTER = module.CHARACTER;
      SKILL_UNLOCKS = module.SKILL_UNLOCKS;
    }, function (module) {
      PERKS = module.PERKS;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      DEFAULT_TUNING = module.DEFAULT_TUNING;
    }],
    execute: function () {
      exports({
        applySheetAction: applySheetAction,
        sheet: sheet
      });
      cclegacy._RF.push({}, "4d812XoUJ9I3ItyOHfR+KRQ", "charsheet-model", undefined);
      var pct = function pct(x) {
        return Math.round(x * 1000) / 10 + '%';
      };
      function statDetail(stat) {
        var p = CHARACTER.perStat;
        switch (stat) {
          case 'str':
            return 'Slash damage: +' + pct(p.strSlashDamage) + ' per point';
          case 'agi':
            return 'Stab damage +' + pct(p.agiStabDamage) + ', crit chance +' + pct(p.agiCritChance) + ' per point';
          case 'vit':
            return 'Max HP: +' + p.vitMaxHp + ' per point';
          case 'end':
            return 'Stamina: +' + p.endMaxStamina + ' per point';
          case 'int':
            return 'Skill damage: +' + pct(p.intSkillDamage) + ' per point';
        }
      }

      /** Skills a fight can use today (data/skills.ts); the others are shown but cannot be upgraded yet. */
      function inFights(id) {
        return SKILLS.some(function (s) {
          return s.id === id;
        });
      }
      function sheet(c) {
        var fo = toFightOptions(c);
        var stats = STAT_IDS.map(function (stat) {
          return {
            action: {
              kind: 'stat',
              stat: stat
            },
            title: stat.toUpperCase() + ' ' + c.stats[stat],
            detail: statDetail(stat),
            button: '+1',
            enabled: c.statPoints > 0
          };
        });
        var perks = PERK_IDS.map(function (perk) {
          var _playerStrikeGapMs, _playerStrikeGapMs2;
          var def = PERKS[perk];
          var rank = c.perks[perk];
          var now = playerStrikeGapMs(DEFAULT_TUNING, (_playerStrikeGapMs = {}, _playerStrikeGapMs[perk] = rank, _playerStrikeGapMs));
          var next = playerStrikeGapMs(DEFAULT_TUNING, (_playerStrikeGapMs2 = {}, _playerStrikeGapMs2[perk] = Math.min(def.maxRank, rank + 1), _playerStrikeGapMs2));
          var max = rank >= def.maxRank;
          return {
            action: {
              kind: 'perk',
              perk: perk
            },
            title: def.name + ' ' + rank + ' / ' + def.maxRank,
            detail: 'Strike gap ' + (now / 1000).toFixed(2) + ' s' + (max ? ' (max)' : ' -> ' + (next / 1000).toFixed(2) + ' s next rank') + ' · ' + PERK_COST_PER_RANK + ' perk point',
            button: max ? 'Max' : 'Buy',
            enabled: !max && c.perkPoints >= PERK_COST_PER_RANK
          };
        });
        var skills = [];
        for (var _iterator = _createForOfIteratorHelperLoose(SKILL_UNLOCKS), _step; !(_step = _iterator()).done;) {
          var u = _step.value;
          var rank = c.skills[u.id];
          if (rank) {
            var fight = inFights(u.id);
            var max = rank >= CHARACTER.skillMaxRank;
            skills.push({
              action: {
                kind: 'skill',
                id: u.id
              },
              title: u.name + ' ' + u.combo + '  rank ' + rank + ' / ' + CHARACTER.skillMaxRank,
              detail: u.effect + ' · upgrade: ' + u.upgrade + (fight ? '' : ' (not in fights yet)'),
              button: max ? 'Max' : fight ? 'Upgrade' : '',
              enabled: fight && !max && c.perkPoints >= 1
            });
          } else {
            // Only the next locked skill is listed, so the page stays one screen.
            skills.push({
              action: null,
              title: u.name + ' ' + u.combo + '  unlocks at level ' + u.level,
              detail: u.effect,
              button: '',
              enabled: false
            });
            break;
          }
        }
        return {
          header: c.name + ' · level ' + c.level + ' · HP ' + fo.maxHp + ' · Stamina ' + fo.maxStamina,
          pointsLine: c.statPoints + ' stat point' + (c.statPoints === 1 ? '' : 's') + ' · ' + c.perkPoints + ' perk point' + (c.perkPoints === 1 ? '' : 's'),
          stats: stats,
          perks: perks,
          skills: skills
        };
      }

      /** Presses one row's button: the character core decides; a disabled row is refused here too. */
      function applySheetAction(c, a) {
        if (a.kind === 'stat') return spendStat(c, a.stat, 1);
        if (a.kind === 'perk') return buyPerk(c, a.perk);
        if (!inFights(a.id)) return {
          ok: false,
          reason: 'skill not in fights yet'
        };
        return upgradeSkill(c, a.id);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/charsheet-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './ui-page.ts', './charsheet-model.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, UI, UiPage, applySheetAction, sheet;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      applySheetAction = module.applySheetAction;
      sheet = module.sheet;
    }],
    execute: function () {
      cclegacy._RF.push({}, "2871d20p3xG2pWSJSbOtOzD", "charsheet-page", undefined); // The character page: spend stat points on the five stats, perk points on Quick Hands and skill ranks; each
      var ROW = 78;
      var CharSheetPage = exports('CharSheetPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(CharSheetPage, _UiPage);
        function CharSheetPage(c, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.c = c;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handle for browser checks. */
        var _proto = CharSheetPage.prototype;
        _proto.press = function press(a) {
          var r = applySheetAction(this.c, a);
          if (!r.ok) return false;
          this.c = r.value;
          this.notice = this.on.changed(this.c) ? '' : 'Could not save on this device.';
          this.refresh();
          return true;
        };
        _proto.build = function build() {
          var _this2 = this;
          var s = sheet(this.c);
          this.label(s.header, 26, 0, 615, UI.text);
          this.label(s.pointsLine, 28, 0, 572, UI.gold);
          var y = 515;
          this.leftLabel('Stats (1 stat point each)', 24, -350, y, UI.dim);
          y -= 50;
          for (var _iterator = _createForOfIteratorHelperLoose(s.stats), _step; !(_step = _iterator()).done;) {
            var r = _step.value;
            this.row(r, y);
            y -= ROW;
          }
          y += 18;
          this.leftLabel('Perks', 24, -350, y, UI.dim);
          y -= 50;
          for (var _iterator2 = _createForOfIteratorHelperLoose(s.perks), _step2; !(_step2 = _iterator2()).done;) {
            var _r = _step2.value;
            this.row(_r, y);
            y -= ROW;
          }
          y += 18;
          this.leftLabel('Skills (unlock by level; 1 perk point per rank)', 24, -350, y, UI.dim);
          y -= 50;
          for (var _iterator3 = _createForOfIteratorHelperLoose(s.skills), _step3; !(_step3 = _iterator3()).done;) {
            var _r2 = _step3.value;
            this.row(_r2, y);
            y -= ROW;
          }
          if (this.notice) this.label(this.notice, 22, 0, -470, UI.red);
          this.button(0, -545, 300, 80, 'Back', function () {
            return _this2.on.back();
          }, {
            primary: true
          });
        };
        _proto.row = function row(r, y) {
          var _this3 = this;
          this.leftLabel(r.title, 26, -350, y + 12, UI.text);
          this.leftLabel(r.detail, 18, -350, y - 18, UI.dim);
          if (r.button && r.action) {
            var a = r.action;
            this.button(290, y, 130, 58, r.button, function () {
              return _this3.press(a);
            }, {
              enabled: r.enabled,
              size: 24
            });
          }
        };
        _createClass(CharSheetPage, [{
          key: "character",
          get: function get() {
            return this.c;
          }
        }]);
        return CharSheetPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/climb.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "4baa6Osz9JHTZr9TxkYsCeP", "climb", undefined); // How a simulated player climbs the floors (core/climb.ts): how it spends points, when it goes back a floor
      // for EXP, and when it counts as stuck. EVERY number here is an agent's guess at a "sensible" player, used
      // only by the balance tools; nothing in the game reads it.
      var CLIMB = exports('CLIMB', {
        /** Stat points go round this list, one at a time. */
        statOrder: ['vit', 'str', 'agi'],
        /** Perk points: Quick Hands first (a shorter strike gap), then the known skills, lowest rank first. */
        perkFirst: 'quickHands',
        /** After this many losses in a row on a floor, play the floor below once for EXP, then try again. */
        grindAfterLosses: 3,
        /** A floor that took this many fights (tries + grinding) without a win counts as "stuck". */
        stuckAfterFights: 60,
        /** Floors climbed by default. */
        floors: 10
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/climb2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './bots.ts', './character.ts', './climb.ts', './combat.ts', './floors2.ts', './rng.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, runBotFight, spendStat, statPointsSpent, buyPerk, upgradeSkill, createCharacter, toFightOptions, CLIMB, PERKS, nextFloor, floorFightOptions, applyFloorResult, seedRng, nextInt;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      runBotFight = module.runBotFight;
    }, function (module) {
      spendStat = module.spendStat;
      statPointsSpent = module.statPointsSpent;
      buyPerk = module.buyPerk;
      upgradeSkill = module.upgradeSkill;
      createCharacter = module.createCharacter;
      toFightOptions = module.toFightOptions;
    }, function (module) {
      CLIMB = module.CLIMB;
    }, function (module) {
      PERKS = module.PERKS;
    }, function (module) {
      nextFloor = module.nextFloor;
      floorFightOptions = module.floorFightOptions;
      applyFloorResult = module.applyFloorResult;
    }, function (module) {
      seedRng = module.seedRng;
      nextInt = module.nextInt;
    }],
    execute: function () {
      exports({
        runClimb: runClimb,
        spendSensibly: spendSensibly
      });
      cclegacy._RF.push({}, "d22faf2NclPc4FZ+knfYVYc", "climb", undefined);
      /** Spends every point the sensible way (data/climb.ts). Pure. */
      function spendSensibly(c) {
        var out = c;
        while (out.statPoints > 0) {
          var r = spendStat(out, CLIMB.statOrder[statPointsSpent(out.stats) % CLIMB.statOrder.length], 1);
          if (!r.ok) break;
          out = r.value;
        }
        while (out.perkPoints > 0) {
          var first = CLIMB.perkFirst;
          if (PERKS[first] && out.perks[first] < PERKS[first].maxRank) {
            var _r = buyPerk(out, first);
            if (_r.ok) {
              out = _r.value;
              continue;
            }
          }
          var known = Object.keys(out.skills).sort(function (a, b) {
            return out.skills[a] - out.skills[b];
          });
          var done = false;
          for (var _iterator = _createForOfIteratorHelperLoose(known), _step; !(_step = _iterator()).done;) {
            var id = _step.value;
            var _r2 = upgradeSkill(out, id);
            if (_r2.ok) {
              out = _r2.value;
              done = true;
              break;
            }
          }
          if (!done) break;
        }
        return out;
      }
      function runClimb(opts) {
        var made = createCharacter({
          name: 'Bot',
          gender: 'male',
          race: opts.race || 'human'
        });
        if (!made.ok) throw new Error(made.reason);
        var c = made.value;
        var target = opts.floors || CLIMB.floors;
        var rng = {
          rng: seedRng(opts.seed)
        };
        var floors = [];
        var fights = 0;
        var fightMs = 0;
        var stuckAt = null;
        var fight = function fight(floor) {
          var extra = _extends({}, toFightOptions(c), floorFightOptions(floor));
          var r = runBotFight({
            seed: nextInt(rng, 1, 0x7ffffffe),
            monsterId: extra.monsterId,
            profile: opts.profile,
            skillRanks: extra.skillRanks,
            perkRanks: extra.perkRanks,
            tuning: opts.tuning,
            speed: opts.speed,
            extra: extra
          });
          fights++;
          fightMs += r.timeMs;
          var won = r.winner === 'player';
          var out = applyFloorResult(c, floor, won);
          if (!out.ok) throw new Error(out.reason);
          c = spendSensibly(out.value.character);
          return won;
        };
        while (c.highestFloorCleared < target) {
          var floor = nextFloor(c);
          var line = {
            floor: floor,
            tries: 0,
            grindFights: 0,
            cleared: false,
            level: c.level
          };
          var lossesInRow = 0;
          while (true) {
            line.level = c.level;
            line.tries++;
            if (fight(floor)) {
              line.cleared = true;
              break;
            }
            lossesInRow++;
            if (line.tries + line.grindFights >= CLIMB.stuckAfterFights) break;
            if (lossesInRow >= CLIMB.grindAfterLosses && floor > 1) {
              fight(floor - 1);
              line.grindFights++;
              lossesInRow = 0;
            }
          }
          floors.push(line);
          if (!line.cleared) {
            stuckAt = floor;
            break;
          }
        }
        return {
          profile: opts.profile,
          reached: c.highestFloorCleared,
          stuckAt: stuckAt,
          fights: fights,
          fightMs: fightMs,
          floors: floors,
          character: c
        };
      }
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
          },
          // agent: "fast, low stamina, high crit" (outline)
          magic: {
            damage: 12,
            critChance: 0
          } // agent: skill-only (Arcane Blade); STR/AGI do not raise it, INT does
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
        comboWindowMs: 1500,
        // outline: "three inputs in a row (within 1.5 s)"
        /** The window grows with a longer strike gap (outline 3.4: "if the gap is longer, the combo window must grow
         * with it"): window = max(comboWindowMs, 2 gaps + this). 100 = the room Eric's numbers leave (1.5 - 2 x 0.7 s). */
        comboGapRoomMs: 100 // agent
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
  var _createForOfIteratorHelperLoose, cclegacy, COMBAT, PERKS, DEFAULT_SKILL_RANKS, SKILLS, resolveTuning, monsterType, startGap, checkStage, onPlayerStrike, setGuard, feintSwitch, currentStage, gapEnd, gapMiddle, attackById, restoreGuardAfterAttack, afterAttack, naturalGuard, seedRng, nextRandom;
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
      checkStage = module.checkStage;
      onPlayerStrike = module.onPlayerStrike;
      setGuard = module.setGuard;
      feintSwitch = module.feintSwitch;
      currentStage = module.currentStage;
      gapEnd = module.gapEnd;
      gapMiddle = module.gapMiddle;
      attackById = module.attackById;
      restoreGuardAfterAttack = module.restoreGuardAfterAttack;
      afterAttack = module.afterAttack;
      naturalGuard = module.naturalGuard;
    }, function (module) {
      seedRng = module.seedRng;
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        comboWindowMs: comboWindowMs,
        createFight: createFight,
        nextTimerMs: nextTimerMs,
        playerStrikeGapMs: playerStrikeGapMs,
        replayFight: replayFight,
        skillUsable: skillUsable,
        step: step
      });
      cclegacy._RF.push({}, "a4d30RzX1hAyJQ/C3zkrquI", "combat", undefined);
      /** A number option, or its default when missing or not a finite number. */
      function opt(v, dflt) {
        return typeof v === 'number' && isFinite(v) ? v : dflt;
      }

      /** The fighter's resolved numbers for this fight (types.ts PlayerMods). */
      function playerMods(opts) {
        var env = opts.environment || {};
        return {
          slashDamageScale: opt(opts.slashDamageScale, 1),
          stabDamageScale: opt(opts.stabDamageScale, 1),
          skillDamageScale: opt(opts.skillDamageScale, 1),
          critChanceBonus: opt(opts.critChanceBonus, 0),
          staminaRegenScale: opt(opts.staminaRegenScale, 1) * opt(env.staminaRegenScale, 1),
          staminaCostScale: opt(env.staminaCostScale, 1),
          dodgeMs: Math.max(1, Math.round(COMBAT.dodgeMs * opt(opts.dodgeScale, 1) * opt(env.dodgeScale, 1))),
          rageBelowHpShare: opt(opts.rageBelowHpShare, 0),
          rageDamageBonus: opt(opts.rageDamageBonus, 0),
          damageTakenScale: env.cold ? opt(opts.coldDamageTakenScale, 1) : 1
        };
      }

      /** HP per second regen minus loss -> a whole-HP timer (null when they cancel out or are both 0). */
      function hpTick(opts) {
        var net = opt(opts.combatHpRegenPerSec, 0) - opt(opts.environment ? opts.environment.hpLossPerSec : undefined, 0);
        if (!(Math.abs(net) > 0)) return null;
        var everyMs = Math.max(1, Math.round(1000 / Math.abs(net)));
        return {
          everyMs: everyMs,
          delta: net > 0 ? 1 : -1,
          nextAtMs: everyMs
        };
      }

      /** A stamina cost of this fight: the base x the floor's cost scale, rounded. */
      function cost(f, base) {
        var s = f.player.mods.staminaCostScale;
        return s === 1 ? base : Math.round(base * s);
      }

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
        var maxHp = Math.max(1, Math.round(opt(opts.maxHp, COMBAT.player.maxHp)));
        var maxStamina = Math.max(1, Math.round(opt(opts.maxStamina, COMBAT.player.maxStamina)));
        var ms = opts.monster || {};
        var monsterHp = Math.max(1, Math.round(type.maxHp * opt(ms.hpScale, 1)));
        var f = {
          timeMs: 0,
          seed: opts.seed,
          rng: seedRng(opts.seed),
          winner: null,
          tuning: tuning,
          player: {
            hp: maxHp,
            maxHp: maxHp,
            stamina: maxStamina,
            maxStamina: maxStamina,
            block: null,
            dodge: null,
            busyUntilMs: 0,
            lastActionAtMs: 0,
            combo: [],
            skillRanks: skillRanks,
            perkRanks: perkRanks,
            strikeGapMs: playerStrikeGapMs(tuning, perkRanks),
            stunUntilMs: 0,
            mods: playerMods(opts),
            hpTick: hpTick(opts),
            skillUses: {},
            wallUntilMs: 0
          },
          monster: {
            typeId: type.id,
            hp: monsterHp,
            maxHp: monsterHp,
            stage: 0,
            guard: type.stages[0].guardSets[0].slice(),
            guardSetIndex: 0,
            phase: 'idle',
            phaseUntilMs: 0,
            gapRestMs: 0,
            windup: null,
            repeat: null,
            level: Math.max(1, opt(ms.level, type.level)),
            damageScale: opt(ms.damageScale, 1),
            bleed: null,
            guardStrip: null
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
                if (!f.winner) checkStage(f, events);
                return;
              }
              var price = cost(f, COMBAT.staminaCost[c.kind]);
              if (p.stamina < price) return refuse(f, events, c.kind, 'noStamina');
              endBlock(f, events, 'attack');
              p.stamina -= price;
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
              if (p.stamina < cost(f, COMBAT.staminaCost.dodge)) return refuse(f, events, c.kind, 'noStamina');
              endBlock(f, events, 'dodge');
              p.stamina -= cost(f, COMBAT.staminaCost.dodge);
              p.lastActionAtMs = now;
              p.combo = [];
              p.dodge = {
                side: c.side,
                untilMs: now + p.mods.dodgeMs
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

      /**
       * The combo window of this fight for a combo of `length` inputs: the outline's 1.5 s, grown when the strike
       * gap is longer so the inputs always fit with COMBAT.comboGapRoomMs to spare (outline 3.4). The first input
       * may come at most this long before the last.
       */
      function comboWindowMs(f, length) {
        if (length === void 0) {
          length = longestCombo();
        }
        var need = Math.max(0, length - 1) * f.player.strikeGapMs + COMBAT.comboGapRoomMs;
        return need > COMBAT.comboWindowMs ? need : COMBAT.comboWindowMs;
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

      /** True if this skill can fire now: known (rank >= 1), affordable, and not used up for this fight. */
      function skillUsable(f, s) {
        if (skillRank(f, s) <= 0) return false;
        if (f.player.stamina < cost(f, s.staminaCost)) return false;
        var limit = s.usesPerFight || 0;
        return !(limit > 0 && (f.player.skillUses[s.id] || 0) >= limit);
      }

      /**
       * The skill this input would complete now: the recent inputs plus this one end with its combo, the first of
       * them within the combo window, and it is usable. Several can match only if one combo ends another (a
       * longer one ending with a shorter one): the longest usable match wins, then the first in SKILLS. A fired
       * skill clears the inputs, so they never count toward the next skill.
       */
      function matchSkill(f, input) {
        var p = f.player;
        var now = f.timeMs;
        var best = null;
        for (var _iterator5 = _createForOfIteratorHelperLoose(SKILLS), _step5; !(_step5 = _iterator5()).done;) {
          var s = _step5.value;
          var n = s.combo.length;
          if (best && n <= best.combo.length) continue;
          if (p.combo.length < n - 1) continue;
          var prev = p.combo.slice(p.combo.length - (n - 1));
          var same = s.combo[n - 1] === input;
          for (var i = 0; same && i < n - 1; i++) same = prev[i].input === s.combo[i];
          if (!same) continue;
          var firstAt = n > 1 ? prev[0].atMs : now;
          if (now - firstAt > comboWindowMs(f, n)) continue;
          if (!skillUsable(f, s)) continue;
          best = s;
        }
        return best;
      }
      function immune(f, effect) {
        var list = monsterType(f.monster.typeId).immune;
        return !!list && list.indexOf(effect) >= 0;
      }
      var ALL_DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      function fireSkill(f, s, input, events) {
        var p = f.player;
        var m = f.monster;
        var now = f.timeMs;
        var rank = skillRank(f, s);
        var k = s.strike;
        var fx = s.effects || {};
        var up = rank - 1;
        p.stamina -= cost(f, s.staminaCost);
        p.lastActionAtMs = now;
        p.busyUntilMs = now + Math.max(p.strikeGapMs, s.recoveryMs);
        p.combo = [];
        p.skillUses[s.id] = (p.skillUses[s.id] || 0) + 1;
        events.push({
          type: 'skillFired',
          atMs: now,
          skillId: s.id,
          rank: rank
        });

        // The guard strip comes before the hits, so it can open the side the skill strikes.
        if (fx.guardStrip) {
          if (immune(f, 'guardStrip')) events.push({
            type: 'skillImmune',
            atMs: now,
            effect: 'guardStrip',
            skillId: s.id
          });else {
            var g = fx.guardStrip;
            m.guardStrip = {
              sides: g.sides,
              first: input,
              untilMs: now + g.ms + g.msPerRank * up
            };
            events.push({
              type: 'skillEffect',
              atMs: now,
              effect: 'guardStrip',
              skillId: s.id,
              untilMs: m.guardStrip.untilMs
            });
            if (m.guard.length > 0) setGuard(f, m.guard, 'skill', events);
          }
        }
        var intoGuard = k.hits > 0 && guardedFor(f, input, k.ignoresGuardOnHitSide);
        var mult = k.damageMult + k.damageMultPerRank * up;
        if (k.execute && m.hp <= (k.execute.belowHpShare + k.execute.belowHpSharePerRank * up) * m.maxHp) mult *= k.execute.damageMult;
        var critBonus = k.critBonus + k.critBonusPerRank * up;
        var skillScale = 1 + (p.mods.skillDamageScale - 1) * ((k.intWeight === undefined ? 1 : k.intWeight) + (k.intWeightPerRank || 0) * up);
        var sides = k.allSides ? ALL_DIRS : [input];
        var landedOpen = false;
        for (var _iterator6 = _createForOfIteratorHelperLoose(sides), _step6; !(_step6 = _iterator6()).done;) {
          var side = _step6.value;
          for (var i = 0; i < k.hits && !f.winner; i++) {
            if (strike(f, k.attack, side, mult, critBonus, k.ignoresGuardOnHitSide, s.id, events, skillScale)) landedOpen = true;
          }
        }
        if (f.winner) return;
        if (fx.bleed && landedOpen) {
          if (immune(f, 'bleed')) events.push({
            type: 'skillImmune',
            atMs: now,
            effect: 'bleed',
            skillId: s.id
          });else {
            var b = fx.bleed;
            var damage = Math.max(1, Math.round(COMBAT.attack[k.attack].damage * (b.damageMult + b.damageMultPerRank * up) * f.tuning.playerDamageScale * hitScale(f, k.attack, skillScale)));
            m.bleed = {
              damage: damage,
              everyMs: b.everyMs,
              nextAtMs: now + b.everyMs,
              ticksLeft: b.ticks,
              skillId: s.id
            };
            events.push({
              type: 'skillEffect',
              atMs: now,
              effect: 'bleed',
              skillId: s.id,
              untilMs: now + b.everyMs * b.ticks
            });
          }
        }
        if (fx.wall) {
          p.wallUntilMs = now + fx.wall.ms + fx.wall.msPerRank * up;
          events.push({
            type: 'skillEffect',
            atMs: now,
            effect: 'wall',
            skillId: s.id,
            untilMs: p.wallUntilMs
          });
        }
        var stunMs = k.stunMs + k.stunMsPerRank * up;
        if (stunMs > 0 && (landedOpen || !k.stunNeedsOpenHit)) stagger(f, stunMs, 'skill', events);
        // The monster reacts to the strike (reads repeats, may riposte); a stance with no hit is not a strike.
        if (k.hits > 0) onPlayerStrike(f, input, intoGuard, events);
      }

      // ---------------- hits ----------------

      /** True if a strike on this input would hit a covered side right now. */
      function guardedFor(f, input, ignoreGuard) {
        return !ignoreGuard && f.monster.guard.indexOf(input) >= 0;
      }

      /** The fighter's multiplier on a hit's base damage (attack stat, skill power, rage); the tuning comes on top. */
      function hitScale(f, attack, skillScale) {
        var mods = f.player.mods;
        var scale = attack === 'slash' ? mods.slashDamageScale : attack === 'stab' ? mods.stabDamageScale : 1;
        if (skillScale !== null) scale *= skillScale;
        if (mods.rageDamageBonus !== 0 && f.player.hp <= mods.rageBelowHpShare * f.player.maxHp) scale *= 1 + mods.rageDamageBonus;
        return scale;
      }

      /** One player hit on the monster. Returns true if it landed on an open side. skillScale: a skill's INT
       * scale (null for a plain attack). */
      function strike(f, attack, input, damageMult, critBonus, ignoreGuard, skillId, events, skillScale) {
        if (skillScale === void 0) {
          skillScale = null;
        }
        var m = f.monster;
        var a = COMBAT.attack[attack];
        var covered = !ignoreGuard && m.guard.indexOf(input) >= 0;
        var scale = hitScale(f, attack, skillId !== null ? skillScale === null ? f.player.mods.skillDamageScale : skillScale : null);
        var base = a.damage * damageMult * f.tuning.playerDamageScale * scale;
        var crit = false;
        var damage;
        if (covered) {
          damage = Math.round(base * COMBAT.coveredSideDamageFactor);
        } else {
          crit = nextRandom(f) < a.critChance + critBonus + f.player.mods.critChanceBonus;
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
        var hitDamage = Math.round(attack.damage * f.tuning.monsterDamageScale * m.damageScale * p.mods.damageTakenScale);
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
        var parryHere = blockedHere && w.kind !== 'unblockable' && now - p.block.sinceMs <= f.tuning.parryWindowMs;
        if (now <= p.wallUntilMs && w.kind !== 'unblockable' && !parryHere) {
          // Iron Wall: a perfect block on every side (not against a purple, unblockable attack); a parry still parries.
          events.push({
            type: 'blocked',
            atMs: now,
            dir: w.dir,
            damage: 0,
            staminaCost: 0,
            wall: true
          });
        } else if (p.dodge) {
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
          var blockCost = cost(f, Math.round(f.tuning.blockStaminaCost * (attack.blockCostScale === undefined ? 1 : attack.blockCostScale)));
          if (w.kind === 'parryOnly' || p.stamina < blockCost) {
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
            p.stamina -= blockCost;
            var _damage = Math.round(hitDamage * COMBAT.blockedHitDamageFactor);
            p.hp = Math.max(0, p.hp - _damage);
            events.push({
              type: 'blocked',
              atMs: now,
              dir: w.dir,
              damage: _damage,
              staminaCost: blockCost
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

      /** When the next fight timer fires (the runner of bot fights uses it to cut steps). */
      function nextTimerMs(f) {
        var m = f.monster;
        var p = f.player;
        var t = m.phaseUntilMs;
        var w = m.windup;
        if (w && w.feintAtMs !== null && w.feintAtMs < t) t = w.feintAtMs;
        if (p.dodge && p.dodge.untilMs < t) t = p.dodge.untilMs;
        if (p.stunUntilMs > 0 && p.stunUntilMs < t) t = p.stunUntilMs;
        if (p.hpTick && p.hpTick.nextAtMs < t) t = p.hpTick.nextAtMs;
        if (m.bleed && m.bleed.nextAtMs < t) t = m.bleed.nextAtMs;
        if (m.guardStrip && m.guardStrip.untilMs < t) t = m.guardStrip.untilMs;
        if (p.wallUntilMs > 0 && p.wallUntilMs < t) t = p.wallUntilMs;
        return t;
      }

      /** Skill effects due now: a bleed tick, the end of a guard strip, the end of an Iron Wall. */
      function skillTimersDue(f, events) {
        var m = f.monster;
        var p = f.player;
        var now = f.timeMs;
        var b = m.bleed;
        if (b && b.nextAtMs <= now) {
          b.ticksLeft--;
          b.nextAtMs += b.everyMs;
          m.hp = Math.max(0, m.hp - b.damage);
          events.push({
            type: 'bleedHit',
            atMs: now,
            damage: b.damage,
            skillId: b.skillId
          });
          if (m.hp <= 0) return finish(f, 'player', events);
          if (b.ticksLeft <= 0) {
            m.bleed = null;
            events.push({
              type: 'skillEffectEnd',
              atMs: now,
              effect: 'bleed'
            });
          }
          checkStage(f, events);
        }
        if (m.guardStrip && m.guardStrip.untilMs <= now) {
          m.guardStrip = null;
          events.push({
            type: 'skillEffectEnd',
            atMs: now,
            effect: 'guardStrip'
          });
          var g = naturalGuard(f);
          if (g.join() !== m.guard.join()) setGuard(f, g, 'skill', events);
        }
        if (p.wallUntilMs > 0 && p.wallUntilMs <= now) {
          p.wallUntilMs = 0;
          events.push({
            type: 'skillEffectEnd',
            atMs: now,
            effect: 'wall'
          });
        }
      }

      /** The HP timer: +1 (regen, never above max) or -1 (a hot floor; can kill). */
      function hpTickDue(f, events) {
        var p = f.player;
        var k = p.hpTick;
        if (!k || k.nextAtMs > f.timeMs) return;
        k.nextAtMs += k.everyMs;
        if (k.delta > 0) {
          if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 1);
          return;
        }
        p.hp = Math.max(0, p.hp - 1);
        events.push({
          type: 'environmentHit',
          atMs: f.timeMs,
          damage: 1
        });
        if (p.hp <= 0) finish(f, 'monster', events);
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
                events.push({
                  type: 'staggerEnd',
                  atMs: now
                });
                setGuard(f, st.guardSets[m.guardSetIndex], 'stagger', events);
                startGap(f);
                break;
              }
          }
        }
        var p = f.player;
        if (!f.winner) skillTimersDue(f, events);
        if (!f.winner) hpTickDue(f, events);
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
        var scale = f.tuning.staminaRegenScale * p.mods.staminaRegenScale;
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
        dodgeHorizontalRatio: 1.5,
        /**
         * The slowest finger we still treat as a quick swipe or flick (px per ms; agent's guess: 60 px in 100 ms).
         * Only used for the floor of the tune panel's hold-time slider (gestureSliderFloors in gestures.ts): such a
         * finger leaves holdMaxMove before a block can start.
         */
        quickFingerPxPerMs: 0.6,
        /** A hold is judged at the start of a frame with the finger's last reported position: up to a frame old. */
        touchLagMs: 17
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
        eventsY: -50,
        comboY: -200,
        hintY: -318,
        hintFont: 22,
        /** "Blocking ↑" / "Dodging ←" / "GUARD BROKEN": left of the player figure. statusY also places the edge strips. */
        statusX: -250,
        statusY: -455,
        /** Where the player's damage number pops (right of the player figure). */
        hurtPopupX: 240,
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

      /**
       * The 8 direction lines around the monster (Eric's prototype, 2026-12-08: thin see-through lines from the
       * centre out to arrowheads, a small crosshair in the centre). Colours [r, g, b, alpha 0..255]. Which line
       * looks how: lines-model.ts. Agent's choices except the prototype's colours (open yellow with a red head,
       * guarded blue, attack red that flashes and thickens).
       */
      var FIGHT_LINES = exports('FIGHT_LINES', {
        /** Lines start this far from the centre and end in an arrowhead at `length`. */
        startGap: 26,
        length: 200,
        headLength: 22,
        /** Half the angle of the arrowhead's two strokes, radians. */
        headSpread: 0.45,
        width: 3,
        /** An attack line grows from `width` to this during the hold, and is this thick in the strike. */
        holdMaxWidth: 7,
        strikeWidth: 9,
        /** Flash of an attack line in the hold: alpha = base +- swing, period in real ms. */
        flashBase: 0.65,
        flashSwing: 0.35,
        flashPeriodMs: 280,
        /** The word on an attack line (PARRY, DODGE, PARRY!, COUNTER): this far out from the centre. */
        wordRadius: 228,
        wordFont: 20,
        /** The player's block: a bar across the line this far out, this long and thick. */
        blockBarAt: 0.72,
        blockBarLength: 44,
        blockBarWidth: 7,
        /** Centre crosshair: circle radius and arm length. */
        crossRadius: 11,
        crossArm: 22,
        /** A feint's old side fades out in this many real ms; a broken guard shows for the stun. */
        feintGhostMs: 450,
        /** A slash streak across the monster / a stab ring, real ms. */
        playerFxMs: 300,
        colors: {
          openLine: [255, 230, 80, 60],
          openHead: [255, 70, 70, 100],
          guardLine: [90, 150, 255, 110],
          guardHead: [110, 170, 255, 170],
          /** Monster staggered: everything open, brighter (strike now). */
          staggerLine: [255, 225, 90, 150],
          staggerHead: [255, 215, 70, 220],
          /** Boss roar (new stage): every line pulses dark red, faintly. */
          roarLine: [200, 30, 50, 120],
          normal: [255, 60, 60, 255],
          unblockable: [185, 90, 255, 255],
          parryOnly: [255, 250, 225, 255],
          /** A riposte ("Counter!"): orange instead of red. */
          counter: [255, 160, 60, 255],
          /** Parry now (the last parryWindowMs of a blockable attack). */
          parryNow: [255, 215, 70, 255],
          feintGhost: [200, 200, 210, 200],
          block: [90, 220, 255, 230],
          guardBroken: [255, 90, 80, 230],
          crossOpen: [255, 70, 70, 100],
          crossGuard: [110, 170, 255, 200],
          playerFx: [255, 255, 255, 220]
        }
      });

      /**
       * The monster's limbs (Eric 2026-12-08: arms, claws or a weapon that show how it hits). Positions are
       * fractions of FIGHT_LAYOUT.bodyRadius from the monster centre, y up. Agent's choices.
       */
      var FIGHT_LIMBS = exports('FIGHT_LIMBS', {
        /** Shoulder of the right limb (the left one is mirrored). */
        shoulder: {
          x: 0.62,
          y: 0.3
        },
        /** The hand at rest (it sways up and down by `sway` with period swayMs). */
        rest: {
          x: 1.0,
          y: -0.4
        },
        sway: 0.06,
        swayMs: 1900,
        /** The mouth (tongue, fangs) and the tail root, and where the tail rests. */
        mouth: {
          x: 0,
          y: -0.1
        },
        tailRoot: {
          x: 0.2,
          y: -0.7
        },
        tailRest: {
          x: 1.05,
          y: -0.95
        },
        /** In the hold the striking hand goes out along the attack line to this share of the line length... */
        reach: 0.8,
        /** ...arriving at this share of the hold, then waits there (pulled back, ready). */
        pullBy: 0.7,
        /** In the strike it swings to this point (toward the player, below the monster). */
        strikeTo: {
          x: 0,
          y: -1.5
        },
        /** The body leans away from the attack side by this many px at the end of the hold. */
        lean: 12,
        /** A hand that stops striking goes back to rest at this share of the way per 16 ms (real time). */
        relax: 0.18
      });

      /**
       * The player figure at the bottom (Eric's prototype: head, shoulders, sword in hand). Origin = the middle of
       * the shoulders' base, design pixels; sizes in units of `size`. Agent's choices.
       */
      var FIGHT_FIGURE = exports('FIGHT_FIGURE', {
        x: 0,
        y: -500,
        size: 120,
        /** Sword hand at rest, and the sword's angle (radians, 0 = pointing right, y up) and length. */
        hand: {
          x: 0.75,
          y: 0.25
        },
        restAngle: 2.07,
        swordLength: 0.9,
        /** Slash: the hand moves through this point (above the shoulders) along the slash, +- swingReach. */
        swingCentre: {
          x: 0,
          y: 0.9
        },
        swingReach: 0.45,
        /** The blade starts this far (radians) behind the slash direction and ends pointing along it. */
        swingArc: 2.1,
        slashMs: 260,
        /** Stab: the hand pushes this far up toward the monster and back. */
        thrustReach: 0.6,
        stabMs: 240,
        /** Block: the hand goes this far toward the blocked side (from swingCentre), the blade across the line. */
        blockReach: 0.4,
        /** Dodge: the figure slides this far sideways and tilts (radians). */
        dodgeLean: 45,
        dodgeTilt: 0.08,
        /** Hit: shakes this many px for flinchMs; parry: the sword flashes gold for parryFlashMs. */
        flinch: 7,
        flinchMs: 320,
        parryFlashMs: 380,
        /** Guard broken: the sword drops to point down-right (kept above the HP bar). */
        stunAngle: -0.3
      });

      /**
       * "Turn your phone upright" cover (review 1: sideways the panels' text was tiny). A landscape window smaller
       * than this (CSS pixels) counts as a phone; phones are at most ~950 x 440 sideways, desktop windows larger.
       * Agent's choice.
       */
      var FIGHT_UPRIGHT = exports('FIGHT_UPRIGHT', {
        maxPhoneHeight: 500,
        maxPhoneWidth: 1000,
        text: 'Turn your phone\nupright',
        font: 96
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/config2.ts", ['cc', './config.ts', './gestures.ts'], function (exports) {
  var cclegacy, FIGHT_INPUT, gestureSliderFloors;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_INPUT = module.FIGHT_INPUT;
    }, function (module) {
      gestureSliderFloors = module.gestureSliderFloors;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ff1d9mlrK1A2be1fItKAyIh", "config", undefined);
      var SWIPE_STEP = 5;
      var HOLD_STEP = 10;
      var FLOORS = gestureSliderFloors(FIGHT_INPUT, {
        swipeMinDist: SWIPE_STEP,
        holdMs: HOLD_STEP
      });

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
        min: FLOORS.swipeMinDist,
        max: 200,
        step: SWIPE_STEP,
        unit: 'px'
      }, {
        key: 'holdMs',
        name: 'Hold time for a block',
        target: 'page',
        min: FLOORS.holdMs,
        max: 400,
        step: HOLD_STEP,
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

System.register("chunks:///_virtual/create-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts'], function (exports) {
  var _extends, cclegacy, APPEARANCE_KEYS, createCharacter, GENDERS, RACE_IDS, CHARACTER, RACES;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      APPEARANCE_KEYS = module.APPEARANCE_KEYS;
      createCharacter = module.createCharacter;
    }, function (module) {
      GENDERS = module.GENDERS;
      RACE_IDS = module.RACE_IDS;
      CHARACTER = module.CHARACTER;
      RACES = module.RACES;
    }],
    execute: function () {
      exports({
        appearanceText: appearanceText,
        checkDraft: checkDraft,
        cycleAppearance: cycleAppearance,
        defaultDraft: defaultDraft,
        raceCard: raceCard,
        selectableRaces: selectableRaces,
        withGender: withGender,
        withName: withName,
        withRace: withRace
      });
      cclegacy._RF.push({}, "2d01dCpyKpLS7FobzddunOH", "create-model", undefined);
      /** The prototype's starting name (Eric's prototype: "Adventurer"); Human first, like the outline's table. */
      function defaultDraft() {
        return {
          name: 'Adventurer',
          gender: GENDERS[0],
          race: RACE_IDS[0],
          appearance: {
            face: 0,
            hair: 0,
            skin: 0,
            outfit: 0
          }
        };
      }

      /** All five races are open (the outline's section 2 lists five; the prototype's grey-out is not used). */
      function selectableRaces() {
        return RACE_IDS.slice();
      }
      function withRace(d, race) {
        return _extends({}, d, {
          race: race,
          appearance: _extends({}, d.appearance)
        });
      }
      function withGender(d, gender) {
        return _extends({}, d, {
          gender: gender,
          appearance: _extends({}, d.appearance)
        });
      }
      function withName(d, name) {
        return _extends({}, d, {
          name: name,
          appearance: _extends({}, d.appearance)
        });
      }

      /** The next (step +1) or previous (-1) choice of one appearance part, wrapping around. */
      function cycleAppearance(d, key, step) {
        var n = CHARACTER.appearanceCounts[key];
        var appearance = _extends({}, d.appearance);
        appearance[key] = ((appearance[key] + step) % n + n) % n;
        return _extends({}, d, {
          appearance: appearance
        });
      }
      var APPEARANCE_PARTS = exports('APPEARANCE_PARTS', APPEARANCE_KEYS.map(function (key) {
        return {
          key: key,
          label: key === 'skin' ? 'Skin / scales' : key === 'outfit' ? 'Outfit' : key === 'face' ? 'Face' : 'Hair'
        };
      }));

      /** "2 / 4" for one appearance part. */
      function appearanceText(d, key) {
        return d.appearance[key] + 1 + ' / ' + CHARACTER.appearanceCounts[key];
      }
      function raceCard(race) {
        var r = RACES[race];
        return {
          id: race,
          name: r.name,
          perk: r.perkText,
          weakness: r.weaknessText,
          style: r.styleText
        };
      }

      /** The character this draft makes, or a message for the player. */
      function checkDraft(d) {
        var r = createCharacter({
          name: d.name,
          gender: d.gender,
          race: d.race,
          appearance: d.appearance
        });
        if (r.ok) return {
          ok: true,
          character: r.value
        };
        if (r.reason.startsWith('name')) return {
          ok: false,
          message: 'Name: 1 to ' + CHARACTER.nameMaxLength + ' letters, at least one you can see'
        };
        return {
          ok: false,
          message: 'Cannot create this character (' + r.reason + ')'
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/create-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character2.ts', './portrait.ts', './ui-page.ts', './create-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, Node, Layers, UITransform, EditBox, HorizontalTextAlignment, VerticalTextAlignment, Label, GENDERS, RACES, CHARACTER, drawPortrait, UI, rgba, UiPage, withName, withGender, selectableRaces, withRace, raceCard, APPEARANCE_PARTS, cycleAppearance, appearanceText, checkDraft, defaultDraft;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      EditBox = module.EditBox;
      HorizontalTextAlignment = module.HorizontalTextAlignment;
      VerticalTextAlignment = module.VerticalTextAlignment;
      Label = module.Label;
    }, function (module) {
      GENDERS = module.GENDERS;
      RACES = module.RACES;
      CHARACTER = module.CHARACTER;
    }, function (module) {
      drawPortrait = module.drawPortrait;
    }, function (module) {
      UI = module.UI;
      rgba = module.rgba;
      UiPage = module.UiPage;
    }, function (module) {
      withName = module.withName;
      withGender = module.withGender;
      selectableRaces = module.selectableRaces;
      withRace = module.withRace;
      raceCard = module.raceCard;
      APPEARANCE_PARTS = module.APPEARANCE_PARTS;
      cycleAppearance = module.cycleAppearance;
      appearanceText = module.appearanceText;
      checkDraft = module.checkDraft;
      defaultDraft = module.defaultDraft;
    }],
    execute: function () {
      cclegacy._RF.push({}, "91ac9Vcn9RD75rGmZhRIQhs", "create-page", undefined);
      var NAME_Y = 470;
      var CreatePage = exports('CreatePage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(CreatePage, _UiPage);
        function CreatePage(on) {
          var _this;
          _this = _UiPage.call(this) || this;
          _this.draft = defaultDraft();
          _this.message = '';
          _this.nameBox = null;
          _this.on = on;
          return _this;
        }

        /** Debug handle for browser checks: the current draft. */
        var _proto = CreatePage.prototype;
        /** Debug handle: set the name as if typed. */
        _proto.setName = function setName(name) {
          this.draft = withName(this.draft, name);
          this.message = '';
          this.refresh();
        };
        _proto.build = function build() {
          var _this2 = this;
          this.label('Create your character', 40, 0, 600, UI.gold);
          this.label('Name', 24, 0, NAME_Y + 56, UI.dim);
          this.makeNameBox();
          GENDERS.forEach(function (gender, i) {
            _this2.button(i === 0 ? -125 : 125, 380, 230, 66, gender === 'male' ? 'Male' : 'Female', function () {
              _this2.draft = withGender(_this2.draft, gender);
              _this2.refresh();
            }, {
              selected: _this2.draft.gender === gender
            });
          });
          selectableRaces().forEach(function (race, i) {
            var row = i < 3 ? 0 : 1;
            var x = row === 0 ? (i - 1) * 235 : (i - 3.5) * 235;
            _this2.button(x, 290 - row * 82, 220, 68, RACES[race].name, function () {
              _this2.draft = withRace(_this2.draft, race);
              _this2.refresh();
            }, {
              selected: _this2.draft.race === race
            });
          });
          var card = raceCard(this.draft.race);
          this.label(card.name + ' · ' + card.style, 28, 0, 140, UI.gold);
          this.label('Perk: ' + card.perk, 22, 0, 100, UI.green);
          this.label('Weakness: ' + card.weakness, 22, 0, 66, UI.red);
          APPEARANCE_PARTS.forEach(function (p, i) {
            var y = -10 - i * 86;
            _this2.leftLabel(p.label, 24, -20, y + 22, UI.dim);
            _this2.button(40, y - 18, 70, 56, '<', function () {
              _this2.draft = cycleAppearance(_this2.draft, p.key, -1);
              _this2.refresh();
            });
            _this2.label(appearanceText(_this2.draft, p.key), 26, 150, y - 18, UI.text);
            _this2.button(260, y - 18, 70, 56, '>', function () {
              _this2.draft = cycleAppearance(_this2.draft, p.key, 1);
              _this2.refresh();
            });
          });
          if (this.message) this.label(this.message, 22, 0, -365, UI.red);
          this.button(0, -450, 480, 100, 'Enter the Abyss', function () {
            return _this2.create();
          }, {
            primary: true
          });
          this.button(-250, -560, 180, 60, 'Back', function () {
            return _this2.on.back();
          }, {
            size: 24
          });
        };
        _proto.drawExtra = function drawExtra(g) {
          // Name box frame (the EditBox draws only its text) and the figure.
          g.fillColor = rgba(25, 24, 34);
          g.strokeColor = rgba(150, 150, 170);
          g.lineWidth = 3;
          g.roundRect(-240, NAME_Y - 36, 480, 72, 12);
          g.fill();
          g.stroke();
          g.fillColor = UI.panel;
          g.roundRect(-360, -340, 300, 330, 16);
          g.fill();
          drawPortrait(g, -210, -170, 0.85, this.draft.race, this.draft.gender, this.draft.appearance);
        };
        _proto.makeNameBox = function makeNameBox() {
          var _this3 = this;
          var n = new Node('name-box');
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(460, 64);
          n.setPosition(0, NAME_Y, 0);
          this.content.addChild(n);
          var box = n.addComponent(EditBox);
          box.inputMode = EditBox.InputMode.SINGLE_LINE;
          box.maxLength = CHARACTER.nameMaxLength;
          box.placeholder = 'Your name';
          box.string = this.draft.name;
          // Labels made by EditBox in code are centre-anchored; it places them as if top-left anchored (as in its
          // prefab), so set that up here, text centred in the box.
          for (var _i = 0, _arr = [box.textLabel, box.placeholderLabel]; _i < _arr.length; _i++) {
            var l = _arr[_i];
            if (!l) continue;
            var t = l.node.getComponent(UITransform);
            t.setAnchorPoint(0, 1);
            t.setContentSize(460, 64);
            l.node.setPosition(-230, 32, 0);
            l.horizontalAlign = HorizontalTextAlignment.CENTER;
            l.verticalAlign = VerticalTextAlignment.CENTER;
            l.overflow = Label.Overflow.CLAMP;
            l.fontSize = 32;
            l.lineHeight = 40;
            l.color = l === box.textLabel ? UI.text : UI.faint;
          }
          n.on(EditBox.EventType.TEXT_CHANGED, function () {
            _this3.draft = withName(_this3.draft, box.string);
          }, this);
          n.on(EditBox.EventType.EDITING_DID_ENDED, function () {
            _this3.draft = withName(_this3.draft, box.string);
            if (_this3.message) {
              _this3.message = '';
              _this3.refresh();
            }
          }, this);
          this.nameBox = box;
        };
        _proto.create = function create() {
          if (this.nameBox) this.draft = withName(this.draft, this.nameBox.string);
          var r = checkDraft(this.draft);
          if (!r.ok) {
            this.message = r.message;
            this.refresh();
            return;
          }
          this.on.created(r.character);
        };
        _createClass(CreatePage, [{
          key: "state",
          get: function get() {
            return this.draft;
          }
        }]);
        return CreatePage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/fight-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './combat2.ts', './combat.ts', './monsters.ts', './skills.ts', './config.ts', './frame.ts', './gestures.ts', './lines-view.ts', './monster-view.ts', './player-view.ts', './upright-cover.ts', './tune-panel.ts', './whats-new.ts', './tune-store.ts', './tune-values.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, Node, Layers, UITransform, input, Input, Graphics, makeLabel, createFight, comboWindowMs, COMBAT, MONSTERS, SKILLS, FIGHT_LAYOUT, FIGHT_SPEED, FIGHT_MONSTERS, FIGHT_INPUT, FIGHT_PICKER, speedButtonRect, runFightFrame, speedButtonAt, Gestures, dirVector, LinesView, MonsterView, PlayerView, UprightCover, TunePanel, WhatsNew, setTuneValue, tuneValues, coreChanged, coreTuning;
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
      comboWindowMs = module.comboWindowMs;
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
      LinesView = module.LinesView;
    }, function (module) {
      MonsterView = module.MonsterView;
    }, function (module) {
      PlayerView = module.PlayerView;
    }, function (module) {
      UprightCover = module.UprightCover;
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

      /** How a fight ends for the page that started it (campaign mode). */

      /**
       * How the page is opened. Only monsterId: the standalone fight (end screen with Fight again and the monster
       * list). With onEnd (a floor of the Abyss): no end-screen buttons; onEnd is called a moment after the fight
       * ends. With onBack (practice from the hub): the end screen also has "Back to hub".
       */

      /** Real time between the end of a floor fight and onEnd, so "You win" / "You died" is seen (agent). */
      var CAMPAIGN_END_DELAY_MS = 1200;
      var FightPage = exports('FightPage', /*#__PURE__*/function () {
        function FightPage(arg) {
          if (arg === void 0) {
            arg = FIGHT_MONSTERS[0];
          }
          this.root = void 0;
          this.g = void 0;
          // edge strips, bars, dodge band, flash
          /** Drawing of the arena (Eric's prototype): monster with limbs, the 8 direction lines, the player figure. */
          this.monsterView = new MonsterView();
          this.linesView = new LinesView();
          this.playerView = new PlayerView();
          /** "Turn your phone upright" while a phone is held sideways; the fight pauses under it. */
          this.upright = new UprightCover();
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
          this.eventLabels = [];
          this.comboLabel = void 0;
          this.skillsLabel = void 0;
          this.hintLabel = void 0;
          this.statusLabel = void 0;
          this.hpText = void 0;
          this.staminaText = void 0;
          this.resultTitle = void 0;
          this.resultInfo = void 0;
          /** Fight time the boss's current stage began (for its roar text). */
          this.stageAtMs = 0;
          this.buttons = [];
          this.speedLabels = [];
          /** Touches that went down on a speed button: never passed to the gestures (no swipe, tap or block). */
          this.speedTouches = {};
          this.monsterId = void 0;
          /** How this page was opened (FightPageOptions). */
          this.opts = void 0;
          this.endSent = false;
          this.opts = typeof arg === 'string' ? {
            monsterId: arg
          } : arg;
          this.monsterId = this.opts.monsterId;
        }
        var _proto = FightPage.prototype;
        _proto.enter = function enter(root) {
          var _this = this;
          this.root = root;
          this.g = this.addGraphics(root);
          this.monsterView.build(root);
          this.linesView.build(root);
          this.playerView.build(root);
          this.monsterName = makeLabel(root, '', 34, 0, FIGHT_LAYOUT.monsterBarY + 44, C_TEXT);
          this.monsterHpText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.monsterBarY, C_TEXT);
          this.monsterState = makeLabel(root, '', 26, FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY + 135, C_GOLD);
          for (var i = 0; i < 3; i++) this.eventLabels.push(makeLabel(root, '', i === 0 ? 42 : 28, 0, FIGHT_LAYOUT.eventsY - (i === 0 ? 0 : 20 + i * 34), C_TEXT));
          this.comboLabel = makeLabel(root, '', 48, 0, FIGHT_LAYOUT.comboY, C_TEXT);
          this.skillsLabel = makeLabel(root, '', 20, 0, FIGHT_LAYOUT.comboY - 46, C_DIM);
          this.hintLabel = makeLabel(root, 'Swipe = slash   ·   Tap the monster = stab\nHold on a side = block (as it strikes = parry)\nQuick sideways flick at a screen edge = dodge\nPurple = only a dodge works · White = only a parry', FIGHT_LAYOUT.hintFont, 0, FIGHT_LAYOUT.hintY, C_TEXT);
          this.statusLabel = makeLabel(root, '', 28, FIGHT_LAYOUT.statusX, FIGHT_LAYOUT.statusY, C_CYAN);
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
          this.resultInfo = makeLabel(this.overlay, '', P.infoFont, 0, P.infoY, C_DIM);
          if (!this.opts.onEnd) {
            this.buttons.push(this.makeButton(0, P.againY, 380, 90, 'Fight again', function () {
              return _this.startFight(_this.monsterId);
            }));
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
            var back = this.opts.onBack;
            if (back) {
              var y = P.firstRowY - Math.ceil(FIGHT_MONSTERS.length / P.columns) * (P.buttonH + P.gapY) - 10;
              this.buttons.push(this.makeButton(0, y, 380, 80, 'Back to hub', function () {
                return back();
              }));
            }
          }
          // Above the end screen, so the stamp, What's new and Tune also work after a fight.
          this.news = new WhatsNew(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH);
          this.tune = new TunePanel(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH, function (was) {
            return _this.onTuneClosed(was);
          });
          this.upright.build(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH);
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
          this.tune.open(!this.fight.winner);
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
          var _this2 = this;
          this.monsterId = monsterId;
          this.gestures.reset();
          this.speedTouches = {};
          this.pending = [];
          this.log = [];
          this.fight = createFight(_extends({}, this.opts.fight || {}, {
            seed: Math.floor(Math.random() * 0x7fffffff),
            monsterId: monsterId,
            tuning: coreTuning(tuneValues())
          }));
          // Only the skills this fighter knows, three to a line (all ten would run off a phone screen).
          var known = SKILLS.filter(function (k) {
            return (_this2.fight.player.skillRanks[k.id] || 0) > 0;
          }).map(function (k) {
            return k.name + ' ' + k.combo.map(function (i) {
              return ARROW[i];
            }).join('');
          });
          var rows = [];
          for (var i = 0; i < known.length; i += 3) rows.push(known.slice(i, i + 3).join('   '));
          this.skillsLabel.string = known.length ? rows.slice(0, 2).join('\n') + (rows.length > 2 ? '   …' : '') : 'No skills yet (first one at level 3)';
          this.endSent = false;
          this.eventLines = [];
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.popups), _step2; !(_step2 = _iterator2()).done;) {
            var p = _step2.value;
            p.label.node.destroy();
          }
          this.popups = [];
          this.flash = null;
          this.monsterView.reset();
          this.linesView.reset();
          this.playerView.reset();
          this.overlay.active = false;
          this.setMonsterName(this.displayName());
          this.fightStartedAtClockMs = this.clockMs;
        };
        _proto.update = function update(dt) {
          // Holds are judged on the page clock of the frame START, the moment step() applies the commands
          // (see frame.ts); only the fight clock is scaled by the speed.
          this.tune.update(dt * 1000);
          var wasSideways = this.upright.isShown;
          var sideways = this.upright.update();
          if (sideways && !wasSideways) this.letGoForPanel();
          if (!this.fight.winner && !this.tune.isOpen && !this.news.isOpen && !sideways) {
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
          if (this.upright.isShown) return;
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
          var m = MONSTERS[this.monsterId];
          var roarMs = e.type === 'stageChange' && m.stages[e.stage] ? m.stages[e.stage].introMs : 0;
          this.linesView.onEvent(e, this.clockMs, roarMs);
          this.monsterView.onEvent(e);
          this.playerView.onEvent(e, this.clockMs);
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
              this.popup('-' + e.damage, FIGHT_LAYOUT.hurtPopupX, FIGHT_LAYOUT.playerHpY + 50, C_RED, 44);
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
              this.popup('-' + e.damage, FIGHT_LAYOUT.hurtPopupX, FIGHT_LAYOUT.playerHpY + 50, C_RED, 44);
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
              break;
            case 'guardChange':
              if (e.reason === 'read') this.say('It reads you: guard moved', C_DIM);
              break;
            case 'stageChange':
              this.stageAtMs = e.atMs;
              this.say(e.name + '!', C_RED);
              this.flashScreen(C_RED);
              this.setMonsterName(this.displayName() + ' · ' + e.name);
              break;
            case 'staggerStart':
              this.say(e.reason === 'parry' ? 'Staggered! Strike now' : 'Stunned!', C_GOLD);
              break;
            case 'fightOver':
              this.showResult(e.winner === 'player');
              break;
          }
        }

        /** The opener's title for its own monster, else the monster's name. */;
        _proto.displayName = function displayName() {
          return this.opts.title && this.monsterId === this.opts.monsterId ? this.opts.title : MONSTERS[this.monsterId].name;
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
          var onEnd = this.opts.onEnd;
          if (onEnd && !this.endSent) {
            // A floor fight: no end-screen buttons; the opener shows the result page a moment later.
            this.endSent = true;
            this.resultInfo.string = '';
            var fight = this.fight,
              log = this.log;
            setTimeout(function () {
              return onEnd({
                won: won,
                fight: fight,
                log: log
              });
            }, CAMPAIGN_END_DELAY_MS);
          }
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
          this.monsterView.update(f, this.clockMs);
          this.linesView.update(f, this.clockMs);
          this.playerView.update(f, this.clockMs);
          this.drawDodgeBand(g, f);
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
        }

        /** Dodge: a cyan band at that screen edge (the player figure also leans that way). */;
        _proto.drawDodgeBand = function drawDodgeBand(g, f) {
          var d = f.player.dodge;
          if (!d) return;
          var sx = d.side === 'left' ? -1 : 1;
          g.fillColor = rgba(90, 220, 255, 60);
          g.rect(sx < 0 ? -FIGHT_LAYOUT.halfW : FIGHT_LAYOUT.halfW - 60, FIGHT_LAYOUT.statusY + 30, 60, 900);
          g.fill();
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
          var fresh = combo.length > 0 && f.timeMs - combo[0].atMs <= comboWindowMs(f);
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
          var _this3 = this;
          FIGHT_SPEED.choices.forEach(function (speed, i) {
            var r = speedButtonRect(i);
            var on = speed === tuneValues().gameSpeed;
            g.fillColor = on ? C_GOLD : rgba(45, 45, 58);
            g.strokeColor = on ? rgba(255, 245, 200) : rgba(110, 110, 130);
            g.lineWidth = on ? 4 : 2;
            g.roundRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, 12);
            g.fill();
            g.stroke();
            _this3.speedLabels[i].color = on ? rgba(40, 30, 0) : C_DIM;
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

System.register("chunks:///_virtual/floors.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "437c7G7kwFEXLCw0ROSMB6m", "floors", undefined); // Floor numbers: monster scaling, rewards, zones. "outline" = Eric's Karaya outline v0.2 section 4 (4.1 to 4.3);
      // everything else is an agent's guess (games/karaya/docs/guesses.md) and only a starting value.
      // The floor count, the boss rhythm and the monster level per floor live in data/character.ts (CHARACTER).
      var FLOORS = exports('FLOORS', {
        /** outline 4.3: monster HP = base x hpGrowth^(floor - 1). */
        hpGrowth: 1.03,
        /** outline 4.3: monster damage = base x damageGrowth^(floor - 1). */
        damageGrowth: 1.025,
        /** outline 4.3: rewards: gold x goldGrowth^(floor - 1). */
        goldGrowth: 1.03,
        /** Gold for a won fight on floor 1 (agent; the outline gives only the growth). */
        goldBase: 10,
        /** A boss floor pays this many times the gold (agent; EXP already pays x3 for a boss: CHARACTER.bossXpMult). */
        bossGoldMult: 3,
        /** outline 4.1: zone boss every this many floors (25, 50, 75...). Shown only; no zone boss exists yet. */
        zoneBossEvery: 25
      });

      /**
       * Zones of 25 floors (outline 4.2). `environment` is what a fight on that zone's floors gets; null = the
       * debuff is not built yet (shown as "not in the game yet"). The amounts not in the outline are guesses.
       */

      var ZONES = exports('ZONES', [{
        id: 1,
        name: 'Mossy Entrance',
        fromFloor: 1,
        toFloor: 25,
        debuff: 'none (tutorial)',
        environment: {}
      }, {
        id: 2,
        name: 'Fungal Caverns',
        fromFloor: 26,
        toFloor: 50,
        debuff: 'Spore mist: -10% stamina regen',
        environment: {
          staminaRegenScale: 0.9
        }
      },
      // "slower dodge" read as a 10% shorter dodge, like the Dwarf's weakness (agent).
      {
        id: 3,
        name: 'Drowned Halls',
        fromFloor: 51,
        toFloor: 75,
        debuff: 'Wet: slower dodge',
        environment: {
          dodgeScale: 0.9
        }
      }, {
        id: 4,
        name: 'Frost Depths',
        fromFloor: 76,
        toFloor: 100,
        debuff: 'Cold: stamina cost +15%',
        environment: {
          staminaCostScale: 1.15,
          cold: true
        }
      },
      // "lose small HP over time": 0.5 HP per second (agent).
      {
        id: 5,
        name: 'Burning Forge',
        fromFloor: 101,
        toFloor: 125,
        debuff: 'Heat: lose small HP over time',
        environment: {
          hpLossPerSec: 0.5
        }
      }, {
        id: 6,
        name: 'Poison Marsh',
        fromFloor: 126,
        toFloor: 150,
        debuff: 'Poison each hit received',
        environment: null
      }, {
        id: 7,
        name: 'Shadow Labyrinth',
        fromFloor: 151,
        toFloor: 175,
        debuff: 'Darkness: wind-up flashes shorter',
        environment: null
      }, {
        id: 8,
        name: 'Crystal Spires',
        fromFloor: 176,
        toFloor: 200,
        debuff: 'Reflected magic damage',
        environment: null
      }, {
        id: 9,
        name: 'Bone Kingdom',
        fromFloor: 201,
        toFloor: 225,
        debuff: 'Enemies revive once at 20% HP',
        environment: null
      }, {
        id: 10,
        name: 'Heart of the Abyss',
        fromFloor: 226,
        toFloor: 250,
        debuff: 'All of the above, mixed',
        environment: null
      }]);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/floors2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './floors.ts', './monsters.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, monsterLevelForFloor, isBossFloor, copyCharacter, addWin, addGold, markFloorCleared, CHARACTER, RACES, ZONES, FLOORS, MONSTER_ORDER, MONSTERS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      monsterLevelForFloor = module.monsterLevelForFloor;
      isBossFloor = module.isBossFloor;
      copyCharacter = module.copyCharacter;
      addWin = module.addWin;
      addGold = module.addGold;
      markFloorCleared = module.markFloorCleared;
    }, function (module) {
      CHARACTER = module.CHARACTER;
      RACES = module.RACES;
    }, function (module) {
      ZONES = module.ZONES;
      FLOORS = module.FLOORS;
    }, function (module) {
      MONSTER_ORDER = module.MONSTER_ORDER;
      MONSTERS = module.MONSTERS;
    }],
    execute: function () {
      exports({
        applyFloorResult: applyFloorResult,
        canFight: canFight,
        floorFightOptions: floorFightOptions,
        floorInfo: floorInfo,
        goldForWin: goldForWin,
        nextFloor: nextFloor,
        roman: roman,
        validFloor: validFloor,
        zoneOf: zoneOf
      });
      cclegacy._RF.push({}, "d569aulDSVG+r9PFei/gn+e", "floors", undefined);
      /** True for 1..CHARACTER.floorCount. */
      function validFloor(floor) {
        return Number.isInteger(floor) && floor >= 1 && floor <= CHARACTER.floorCount;
      }
      function zoneOf(floor) {
        for (var _iterator = _createForOfIteratorHelperLoose(ZONES), _step; !(_step = _iterator()).done;) {
          var z = _step.value;
          if (floor >= z.fromFloor && floor <= z.toFloor) return z;
        }
        return ZONES[ZONES.length - 1];
      }
      var ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      /** 1..39 as Roman numerals (tiers go to 25). */
      function roman(n) {
        var out = '';
        var left = Math.max(1, Math.floor(n));
        for (var _iterator2 = _createForOfIteratorHelperLoose(ROMAN), _step2; !(_step2 = _iterator2()).done;) {
          var _step2$value = _step2.value,
            v = _step2$value[0],
            s = _step2$value[1];
          while (left >= v) {
            out += s;
            left -= v;
          }
        }
        return out;
      }

      /** Everything about floor n. Throws on a floor outside 1..floorCount (callers check validFloor). */
      function floorInfo(floor) {
        if (!validFloor(floor)) throw new Error('no such floor: ' + floor);
        var handMade = MONSTER_ORDER.length;
        var monsterId = MONSTER_ORDER[(floor - 1) % handMade];
        var type = MONSTERS[monsterId];
        var tier = Math.floor((floor - 1) / handMade) + 1;
        var steps = floor - type.floor; // floors below the hand-made one: 0 on floors 1..10
        var hpScale = Math.pow(FLOORS.hpGrowth, steps);
        var damageScale = Math.pow(FLOORS.damageGrowth, steps);
        return {
          floor: floor,
          monsterId: monsterId,
          tier: tier,
          name: tier > 1 ? type.name + ' ' + roman(tier) : type.name,
          level: tier > 1 ? monsterLevelForFloor(floor) : type.level,
          boss: isBossFloor(floor),
          zoneBoss: floor % FLOORS.zoneBossEvery === 0,
          hpScale: hpScale,
          damageScale: damageScale,
          maxHp: Math.max(1, Math.round(type.maxHp * hpScale)),
          zone: zoneOf(floor),
          description: type.description.slice()
        };
      }

      /** The createFight options of a floor's monster and zone; add seed, tuning and toFightOptions(character). */
      function floorFightOptions(floor) {
        var info = floorInfo(floor);
        var opts = {
          monsterId: info.monsterId
        };
        if (info.tier > 1) opts.monster = {
          level: info.level,
          hpScale: info.hpScale,
          damageScale: info.damageScale
        };
        if (info.zone.environment && Object.keys(info.zone.environment).length > 0) opts.environment = _extends({}, info.zone.environment);
        return opts;
      }

      /** Gold for winning floor n (outline: x 1.03^(floor - 1); base and boss bonus are guesses; Human +10%). */
      function goldForWin(race, floor) {
        var base = FLOORS.goldBase * Math.pow(FLOORS.goldGrowth, floor - 1) * (isBossFloor(floor) ? FLOORS.bossGoldMult : 1);
        return Math.round(base * RACES[race].goldScale);
      }

      /** The deepest floor this character may fight: the one after the deepest cleared (capped). */
      function nextFloor(c) {
        return Math.min(CHARACTER.floorCount, c.highestFloorCleared + 1);
      }

      /** True if the character may fight floor n now: any cleared floor (replay) or the next one. */
      function canFight(c, floor) {
        return validFloor(floor) && floor <= nextFloor(c);
      }
      /**
       * What a fight on floor n does to the character. Win: EXP (character core, x3 on a boss floor), gold, the
       * floor marked cleared (a boss's first clear gives a perk point). Loss: nothing changes: EXP is kept and the
       * floor can be tried again (outline 4.1 "keep EXP"; the run's loot to lose does not exist yet).
       */
      function applyFloorResult(c, floor, won) {
        if (!canFight(c, floor)) return {
          ok: false,
          reason: 'floor ' + floor + ' is not open to this character'
        };
        if (!won) {
          return {
            ok: true,
            value: {
              character: copyCharacter(c),
              floor: floor,
              won: won,
              xpGained: 0,
              goldGained: 0,
              levelsGained: 0,
              skillsUnlocked: [],
              firstClear: false,
              bossPerkPoints: 0,
              next: floor
            }
          };
        }
        var info = floorInfo(floor);
        var w = addWin(c, {
          monsterLevel: info.level,
          boss: info.boss
        });
        var gold = goldForWin(c.race, floor);
        var withGold = addGold(w.character, gold);
        var firstClear = floor > c.highestFloorCleared;
        var cleared = markFloorCleared(withGold, floor);
        if (!cleared.ok) return cleared;
        var bossPerkPoints = cleared.value.perkPoints - withGold.perkPoints;
        return {
          ok: true,
          value: {
            character: cleared.value,
            floor: floor,
            won: won,
            xpGained: w.xpGained,
            goldGained: cleared.value.gold - c.gold,
            levelsGained: w.levelsGained,
            skillsUnlocked: w.skillsUnlocked,
            firstClear: firstClear,
            bossPerkPoints: bossPerkPoints,
            next: Math.min(CHARACTER.floorCount, floor + 1)
          }
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/flow.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './character.ts', './floors2.ts', './charsheet-page.ts', './create-page.ts', './fight-page.ts', './config.ts', './home-page.ts', './hub-page.ts', './result-model.ts', './result-page.ts', './save-slot.ts'], function (exports) {
  var _extends, cclegacy, showPage, toFightOptions, nextFloor, floorInfo, floorFightOptions, applyFloorResult, CharSheetPage, CreatePage, FightPage, FIGHT_MONSTERS, HomePage, HubPage, SAVE_FAILED_TEXT, ResultPage, loadCharacter, saveCharacter;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      showPage = module.showPage;
    }, function (module) {
      toFightOptions = module.toFightOptions;
    }, function (module) {
      nextFloor = module.nextFloor;
      floorInfo = module.floorInfo;
      floorFightOptions = module.floorFightOptions;
      applyFloorResult = module.applyFloorResult;
    }, function (module) {
      CharSheetPage = module.CharSheetPage;
    }, function (module) {
      CreatePage = module.CreatePage;
    }, function (module) {
      FightPage = module.FightPage;
    }, function (module) {
      FIGHT_MONSTERS = module.FIGHT_MONSTERS;
    }, function (module) {
      HomePage = module.HomePage;
    }, function (module) {
      HubPage = module.HubPage;
    }, function (module) {
      SAVE_FAILED_TEXT = module.SAVE_FAILED_TEXT;
    }, function (module) {
      ResultPage = module.ResultPage;
    }, function (module) {
      loadCharacter = module.loadCharacter;
      saveCharacter = module.saveCharacter;
    }],
    execute: function () {
      cclegacy._RF.push({}, "4a50dpRpANIb5ph+IInnHwW", "flow", undefined);
      var character = null;
      /** The floor the hub shows (kept while moving between pages). */
      var hubFloor = 1;
      /** Shown on the next page when the last save failed. */
      var saveNotice = '';
      function save(c) {
        character = c;
        var ok = saveCharacter(c);
        saveNotice = ok ? '' : SAVE_FAILED_TEXT;
        return ok;
      }
      var flow = exports('flow', {
        /** The home page with the save on this device (if any) loaded as the character in play. */homePage: function homePage() {
          var loaded = loadCharacter();
          character = loaded.character;
          var note = loaded.source === 'backup' ? 'Your last save was damaged: the one before it was loaded.' : '';
          return new HomePage(character, {
            continueGame: function continueGame() {
              return flow.hub(nextFloorOf());
            },
            newGame: function newGame() {
              return flow.create();
            }
          }, note);
        },
        home: function home() {
          showPage(flow.homePage());
        },
        create: function create() {
          showPage(new CreatePage({
            created: function created(c) {
              save(c);
              flow.hub(1);
            },
            back: function back() {
              return flow.home();
            }
          }));
        },
        hub: function hub(floor) {
          if (!character) return flow.home();
          if (floor !== undefined) hubFloor = floor;
          var c = character;
          showPage(new HubPage(c, hubFloor, {
            fight: function fight(f) {
              return flow.fight(f);
            },
            character: function character() {
              return flow.sheet();
            },
            practice: function practice() {
              return flow.practice();
            },
            home: function home() {
              return flow.home();
            }
          }, saveNotice));
        },
        sheet: function sheet() {
          if (!character) return flow.home();
          showPage(new CharSheetPage(character, {
            changed: function changed(c) {
              return save(c);
            },
            back: function back() {
              return flow.hub();
            }
          }, saveNotice));
        },
        /** A floor fight with the character's fight options and the floor's monster and zone. */fight: function fight(floor) {
          if (!character) return flow.home();
          var c = character;
          var info = floorInfo(floor);
          hubFloor = floor;
          var fo = floorFightOptions(floor);
          showPage(new FightPage({
            monsterId: fo.monsterId,
            fight: _extends({}, toFightOptions(c), fo),
            title: 'Floor ' + floor + ' · ' + info.name,
            onEnd: function onEnd(r) {
              return flow.result(floor, r.won);
            }
          }));
        },
        result: function result(floor, won) {
          if (!character) return flow.home();
          var out = applyFloorResult(character, floor, won);
          if (!out.ok) return flow.hub();
          var saved = save(out.value.character);
          hubFloor = out.value.next;
          showPage(new ResultPage(out.value, saved, {
            next: function next(f) {
              return flow.fight(f);
            },
            retry: function retry(f) {
              return flow.fight(f);
            },
            hub: function hub() {
              return flow.hub();
            }
          }));
        },
        /** The old pick-any-monster fight with today's standard fighter, no rewards, and Back to hub. */practice: function practice() {
          showPage(new FightPage({
            monsterId: FIGHT_MONSTERS[0],
            onBack: function onBack() {
              return flow.hub();
            }
          }));
        },
        /** Read-only view of the character in play (debug handle for browser checks). */
        get character() {
          return character;
        }
      });
      function nextFloorOf() {
        return character ? nextFloor(character) : 1;
      }

      // Debug handle for the browser build (checks drive the loop from the console). Never read by game code.
      globalThis.karaya = flow;
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/frame.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './config.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, step, FIGHT_SPEED, FIGHT_UPRIGHT;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      step = module.step;
    }, function (module) {
      FIGHT_SPEED = module.FIGHT_SPEED;
      FIGHT_UPRIGHT = module.FIGHT_UPRIGHT;
    }],
    execute: function () {
      exports({
        gameFrameMs: gameFrameMs,
        isSidewaysPhone: isSidewaysPhone,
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

      /**
       * True for a phone held sideways: a landscape window (CSS pixels) that is small. A desktop-sized window is
       * never covered, nor is a window whose size is unknown (WeChat locks the game to portrait anyway).
       */
      function isSidewaysPhone(width, height) {
        if (!(width > 0) || !(height > 0)) return false;
        return width > height && height < FIGHT_UPRIGHT.maxPhoneHeight && width < FIGHT_UPRIGHT.maxPhoneWidth;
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
        dirVector: dirVector,
        gestureSliderFloors: gestureSliderFloors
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

      /**
       * The lowest swipe length and hold time the tune panel may set, so that one gesture cannot swallow another
       * (review 1). Derived from the thresholds, never typed in:
       * - swipe length >= dodgeMinDist: a shorter swipe would fire a slash before an edge flick becomes a dodge;
       *   >= tapMaxMove: a tap that wobbles would become a slash before it can be a stab; >= holdMaxMove: a finger
       *   resting still enough to block would become a slash first.
       * - hold time >= holdMaxMove / quickFingerPxPerMs + touchLagMs: a quick swipe or flick is out of the hold
       *   circle before a block can start, even judged with a position one frame old.
       * Both are rounded up to the slider's step (`steps`).
       */
      function gestureSliderFloors(cfg, steps) {
        var up = function up(v, step) {
          return Math.ceil(v / step - 1e-9) * step;
        };
        return {
          swipeMinDist: up(Math.max(cfg.dodgeMinDist, cfg.tapMaxMove, cfg.holdMaxMove), steps.swipeMinDist),
          holdMs: up(cfg.holdMaxMove / cfg.quickFingerPxPerMs + cfg.touchLagMs, steps.holdMs)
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

System.register("chunks:///_virtual/hit.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        hitIndex: hitIndex,
        inside: inside,
        wrapText: wrapText
      });
      cclegacy._RF.push({}, "14ff0OWYVpLHIRCRl4rquqP", "hit", undefined); // Button hit tests without the engine (tested by games/karaya/tests/pages.test.ts). Coordinates are design
      // pixels with the origin at the screen centre, y up.
      function inside(r, x, y) {
        return Math.abs(x - r.x) <= r.w / 2 && Math.abs(y - r.y) <= r.h / 2;
      }

      /** Index of the last rect (drawn on top) under (x, y), or -1. */
      function hitIndex(rects, x, y) {
        for (var i = rects.length - 1; i >= 0; i--) if (inside(rects[i], x, y)) return i;
        return -1;
      }

      /** Wraps text into lines of at most `max` characters (labels here have no width limit). */
      function wrapText(text, max) {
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
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/home-model.ts", ['cc', './character2.ts'], function (exports) {
  var cclegacy, RACES;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      RACES = module.RACES;
    }],
    execute: function () {
      exports({
        homeView: homeView,
        onNewGame: onNewGame
      });
      cclegacy._RF.push({}, "e336aqu2kFCXrizKAdgir16", "home-model", undefined); // The home page's choices without the engine. Tested by games/karaya/tests/pages.test.ts.
      /**
       * `saved` is the character on this device (null = none). `confirming` = the player pressed New game while a
       * save exists: the page asks before the save is replaced.
       */
      function homeView(saved, confirming) {
        var saveLine = saved ? saved.name + ' · ' + RACES[saved.race].name + ' · level ' + saved.level + ' · deepest floor ' + saved.highestFloorCleared : '';
        if (saved && confirming) {
          return {
            saveLine: saveLine,
            question: 'Start a new game?\nYour character ' + saved.name + ' (level ' + saved.level + ') will be replaced\nwhen the new one is created.',
            buttons: [{
              id: 'confirmNew',
              label: 'Yes, new game'
            }, {
              id: 'cancelNew',
              label: 'No, keep it'
            }]
          };
        }
        var buttons = [];
        if (saved) buttons.push({
          id: 'continue',
          label: 'Continue'
        });
        buttons.push({
          id: 'new',
          label: 'New game'
        });
        return {
          saveLine: saveLine,
          buttons: buttons,
          question: ''
        };
      }

      /** What New game does: ask first if a save would be replaced. */
      function onNewGame(saved) {
        return saved ? 'confirm' : 'create';
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/home-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './ui-page.ts', './home-model.ts'], function (exports) {
  var _inheritsLoose, cclegacy, UI, UiPage, homeView, onNewGame;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      homeView = module.homeView;
      onNewGame = module.onNewGame;
    }],
    execute: function () {
      cclegacy._RF.push({}, "1185bfX3HRK16zGIBrt9JwB", "home-page", undefined); // The title page: Continue (when a save exists) and New game (asks first when it would replace a save), with
      var HomePage = exports('HomePage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(HomePage, _UiPage);
        function HomePage(saved, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.confirming = false;
          _this.saved = saved;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }
        var _proto = HomePage.prototype;
        _proto.build = function build() {
          var _this2 = this;
          var v = homeView(this.saved, this.confirming);
          this.label('KARAYA', 110, 0, 420, UI.gold);
          this.label('Floors of the Abyss', 32, 0, 320, UI.dim);
          if (v.saveLine) this.label(v.saveLine, 26, 0, 210, UI.text);
          if (v.question) this.label(v.question, 28, 0, 110, UI.text);
          v.buttons.forEach(function (b, i) {
            var y = (v.question ? -60 : 40) - i * 130;
            _this2.button(0, y, 480, 104, b.label, function () {
              return _this2.press(b.id);
            }, {
              primary: i === 0
            });
          });
          if (this.notice) this.label(this.notice, 22, 0, -420, UI.red);
        };
        _proto.press = function press(id) {
          if (id === 'continue') this.on.continueGame();else if (id === 'new') {
            if (onNewGame(this.saved) === 'create') this.on.newGame();else {
              this.confirming = true;
              this.refresh();
            }
          } else if (id === 'confirmNew') this.on.newGame();else if (id === 'cancelNew') {
            this.confirming = false;
            this.refresh();
          }
        };
        return HomePage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/hub-model.ts", ['cc', './character.ts', './character2.ts', './floors2.ts'], function (exports) {
  var cclegacy, toFightOptions, xpToNext, CHARACTER, RACES, STAT_IDS, nextFloor, floorInfo, canFight;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      toFightOptions = module.toFightOptions;
      xpToNext = module.xpToNext;
    }, function (module) {
      CHARACTER = module.CHARACTER;
      RACES = module.RACES;
      STAT_IDS = module.STAT_IDS;
    }, function (module) {
      nextFloor = module.nextFloor;
      floorInfo = module.floorInfo;
      canFight = module.canFight;
    }],
    execute: function () {
      exports({
        clampFloor: clampFloor,
        defaultFloor: defaultFloor,
        hubView: hubView,
        stepFloor: stepFloor
      });
      cclegacy._RF.push({}, "fd34esqW69LWK+Qt2Kj2Dcs", "hub-model", undefined);
      /** The floor the hub opens on: the deepest open floor. */
      function defaultFloor(c) {
        return nextFloor(c);
      }

      /** A floor the selector may show: 1 .. the deepest open floor. */
      function clampFloor(c, floor) {
        var max = nextFloor(c);
        if (!Number.isFinite(floor)) return max;
        return Math.max(1, Math.min(max, Math.round(floor)));
      }

      /** The floor after pressing "<" (-1) or ">" (+1); stays inside the open floors. */
      function stepFloor(c, floor, delta) {
        return clampFloor(c, clampFloor(c, floor) + delta);
      }
      function hubView(c, floorAsked) {
        var floor = clampFloor(c, floorAsked);
        var info = floorInfo(floor);
        var fo = toFightOptions(c);
        var next = xpToNext(c.level);
        var atCap = c.level >= CHARACTER.levelCap;
        var pts = [];
        if (c.statPoints > 0) pts.push(c.statPoints + ' stat point' + (c.statPoints === 1 ? '' : 's'));
        if (c.perkPoints > 0) pts.push(c.perkPoints + ' perk point' + (c.perkPoints === 1 ? '' : 's'));
        return {
          floor: floor,
          floorLine: 'Floor ' + floor + ' of ' + CHARACTER.floorCount + ' · ' + info.zone.name,
          floorState: floor > c.highestFloorCleared ? 'New floor' : 'Cleared: replay for EXP and gold',
          monsterLine: (info.boss ? 'BOSS · ' : '') + info.name + ' · level ' + info.level + ' · ' + info.maxHp + ' HP',
          boss: info.boss,
          description: info.description,
          zoneLine: 'Zone effect: ' + info.zone.debuff + (info.zone.environment === null ? ' (not in the game yet)' : ''),
          nameLine: c.name + ' · ' + RACES[c.race].name + ' ' + c.gender,
          levelLine: 'Level ' + c.level,
          xpLine: atCap ? 'EXP: max level' : 'EXP ' + c.xp + ' / ' + next,
          xpShare: atCap ? 1 : Math.max(0, Math.min(1, c.xp / next)),
          bodyLine: 'HP ' + fo.maxHp + ' · Stamina ' + fo.maxStamina + ' · Strike gap ' + (fo.strikeGapMs / 1000).toFixed(2) + ' s',
          statsLine: STAT_IDS.map(function (s) {
            return s.toUpperCase() + ' ' + c.stats[s];
          }).join('  '),
          goldLine: 'Gold ' + c.gold,
          pointsLine: pts.length ? pts.join(' and ') + ' to spend' : '',
          canPrev: floor > 1,
          canNext: floor < nextFloor(c),
          canFight: canFight(c, floor)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/hub-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './portrait.ts', './hit.ts', './ui-page.ts', './hub-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, drawPortrait, wrapText, UI, rgba, UiPage, hubView, stepFloor;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      drawPortrait = module.drawPortrait;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      UI = module.UI;
      rgba = module.rgba;
      UiPage = module.UiPage;
    }, function (module) {
      hubView = module.hubView;
      stepFloor = module.stepFloor;
    }],
    execute: function () {
      cclegacy._RF.push({}, "5ef56vdHRxNI4Z638M1ok/Y", "hub-page", undefined); // The hub between fights: the floor to fight (selector over the open floors, the monster and its lines), the
      var HubPage = exports('HubPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(HubPage, _UiPage);
        function HubPage(c, floor, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.c = c;
          _this.floor = floor;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handle for browser checks: the floor shown. */
        var _proto = HubPage.prototype;
        _proto.build = function build() {
          var _this2 = this;
          var v = hubView(this.c, this.floor);
          this.floor = v.floor;
          this.label(v.floorLine, 30, 0, 610, UI.gold);
          this.label(v.floorState, 22, 0, 572, v.floorState === 'New floor' ? UI.cyan : UI.dim);
          this.button(-310, 512, 90, 66, '<', function () {
            _this2.floor = stepFloor(_this2.c, _this2.floor, -1);
            _this2.refresh();
          }, {
            enabled: v.canPrev
          });
          this.button(310, 512, 90, 66, '>', function () {
            _this2.floor = stepFloor(_this2.c, _this2.floor, 1);
            _this2.refresh();
          }, {
            enabled: v.canNext
          });
          var name = this.label(v.monsterLine, 26, 0, 512, v.boss ? UI.red : UI.text);
          name.fontSize = Math.min(26, Math.floor(500 / (0.55 * v.monsterLine.length)));
          this.label(wrapText(v.description.join(' '), 52), 21, 0, 420, UI.dim);
          this.label(v.zoneLine, 20, 0, 330, UI.dim);
          this.button(0, 250, 480, 104, 'Fight floor ' + v.floor, function () {
            return _this2.on.fight(_this2.floor);
          }, {
            primary: true,
            enabled: v.canFight
          });
          this.leftLabel(v.nameLine, 26, -120, 140, UI.text);
          this.leftLabel(v.levelLine, 30, -120, 100, UI.gold);
          this.leftLabel(v.xpLine, 20, -120, 30, UI.text);
          this.leftLabel(v.bodyLine, 20, -120, -10, UI.text);
          this.leftLabel(v.statsLine, 22, -120, -50, UI.text);
          this.leftLabel(v.goldLine, 24, -120, -90, UI.gold);
          if (v.pointsLine) this.leftLabel(v.pointsLine, 22, -120, -130, UI.cyan);
          this.button(0, -230, 480, 90, v.pointsLine ? 'Character (points to spend)' : 'Character', function () {
            return _this2.on.character();
          }, {
            primary: !!v.pointsLine
          });
          this.button(0, -335, 480, 80, 'Practice (any monster, no rewards)', function () {
            return _this2.on.practice();
          }, {
            size: 24
          });
          this.button(-250, -440, 180, 64, 'Home', function () {
            return _this2.on.home();
          }, {
            size: 24
          });
          if (this.notice) this.label(this.notice, 20, 0, -540, UI.red);
        };
        _proto.drawExtra = function drawExtra(g) {
          var v = hubView(this.c, this.floor);
          g.fillColor = UI.panel;
          g.roundRect(-360, -170, 720, 350, 18);
          g.fill();
          // EXP bar under the level line
          g.fillColor = rgba(45, 45, 58);
          g.roundRect(-120, 50, 460, 16, 6);
          g.fill();
          if (v.xpShare > 0) {
            g.fillColor = rgba(140, 110, 255);
            g.roundRect(-120, 50, 460 * v.xpShare, 16, 6);
            g.fill();
          }
          drawPortrait(g, -240, -10, 0.55, this.c.race, this.c.gender, this.c.appearance);
        };
        _createClass(HubPage, [{
          key: "selectedFloor",
          get: function get() {
            return this.floor;
          }
        }]);
        return HubPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/limb-pose.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './gestures.ts'], function (exports) {
  var _extends, cclegacy, FIGHT_LIMBS, FIGHT_LINES, dirVector;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_LIMBS = module.FIGHT_LIMBS;
      FIGHT_LINES = module.FIGHT_LINES;
    }, function (module) {
      dirVector = module.dirVector;
    }],
    execute: function () {
      exports({
        bodyLean: bodyLean,
        holdTip: holdTip,
        limbRoot: limbRoot,
        pullPoint: pullPoint,
        relaxShare: relaxShare,
        restTip: restTip,
        slotsOf: slotsOf,
        strikeLimb: strikeLimb,
        strikePoint: strikePoint,
        strikeSlot: strikeSlot,
        strikeTip: strikeTip
      });
      cclegacy._RF.push({}, "65fddCHKDxMQ65HekiFE9by", "limb-pose", undefined); // Where the monster's limbs are: which limb strikes, where the striking hand is at a phase progress p, and

      /** The limb slots a monster can strike with. */

      var lerp = function lerp(a, b, k) {
        return {
          x: a.x + (b.x - a.x) * k,
          y: a.y + (b.y - a.y) * k
        };
      };
      var smooth = function smooth(t) {
        var c = t <= 0 ? 0 : t >= 1 ? 1 : t;
        return c * c * (3 - 2 * c);
      };

      /** The limb an attack strikes with: the attack's own (byAttack), else the monster's default. */
      function strikeLimb(limbs, attackId) {
        return limbs.byAttack && limbs.byAttack[attackId] || limbs.strikeWith;
      }

      /**
       * Which slot strikes from side `dir`. 'side' = the hand on the attack's side (straight up or down: the
       * right hand); a side with no limb falls back to the other. Weapon hands always strike with themselves.
       */
      function strikeSlot(limbs, attackId, dir) {
        var s = strikeLimb(limbs, attackId);
        if (s !== 'side') return s;
        var vx = dirVector(dir).x;
        var want = vx < -0.1 ? 'left' : 'right';
        if (limbs[want]) return want;
        var other = want === 'left' ? 'right' : 'left';
        return limbs[other] ? other : limbs.mouth ? 'mouth' : 'right';
      }

      /** Where a slot is attached (shoulder, mouth or tail root), in units of the body radius, y up. */
      function limbRoot(slot) {
        var F = FIGHT_LIMBS;
        if (slot === 'left') return {
          x: -F.shoulder.x,
          y: F.shoulder.y
        };
        if (slot === 'right') return {
          x: F.shoulder.x,
          y: F.shoulder.y
        };
        if (slot === 'mouth') return _extends({}, F.mouth);
        return _extends({}, F.tailRoot);
      }

      /** Where a slot's hand (tip) rests, with the idle sway (`clockMs` = real page clock), in body radii. */
      function restTip(slot, clockMs) {
        var F = FIGHT_LIMBS;
        var sway = Math.sin(clockMs / F.swayMs * Math.PI * 2) * F.sway;
        if (slot === 'left') return {
          x: -F.rest.x,
          y: F.rest.y + sway
        };
        if (slot === 'right') return {
          x: F.rest.x,
          y: F.rest.y - sway
        };
        if (slot === 'mouth') return _extends({}, F.mouth);
        return {
          x: F.tailRest.x,
          y: F.tailRest.y + sway
        };
      }

      /** The point on the attack line the hand pulls back to in the hold, in body radii (bodyRadius given). */
      function pullPoint(dir, bodyRadius) {
        var v = dirVector(dir);
        var d = FIGHT_LINES.length * FIGHT_LIMBS.reach / bodyRadius;
        return {
          x: v.x * d,
          y: v.y * d
        };
      }

      /** The point the strike swings to (toward the player), in body radii. */
      function strikePoint() {
        return _extends({}, FIGHT_LIMBS.strikeTo);
      }

      /**
       * The striking tip in the hold: from `from` (where it was when this pose began: at rest, or where a feint's
       * first pose left it) out along the attack line, arriving at pullBy of the hold and waiting there.
       */
      function holdTip(from, dir, p, bodyRadius) {
        return lerp(from, pullPoint(dir, bodyRadius), smooth(p / FIGHT_LIMBS.pullBy));
      }

      /** The striking tip in the strike: from the pulled-back point to the strike point, evenly (as the prototype). */
      function strikeTip(dir, p, bodyRadius) {
        var c = p <= 0 ? 0 : p >= 1 ? 1 : p;
        return lerp(pullPoint(dir, bodyRadius), strikePoint(), c);
      }

      /** The body leans away from the attack side in the hold (px), and comes back in the strike. */
      function bodyLean(dir, phase, p) {
        var v = dirVector(dir);
        var k = phase === 'hold' ? smooth(p) : 1 - smooth(p * 2);
        return {
          x: -v.x * FIGHT_LIMBS.lean * k,
          y: -v.y * FIGHT_LIMBS.lean * k
        };
      }

      /** An idle tip relaxing toward rest: the share of the way to go in a frame of `realMs` (frame-rate safe). */
      function relaxShare(realMs) {
        return 1 - Math.pow(1 - FIGHT_LIMBS.relax, Math.max(0, realMs) / 16);
      }

      /** The slots a monster has (to draw at rest). */
      function slotsOf(limbs) {
        var out = [];
        if (limbs.left) out.push('left');
        if (limbs.right) out.push('right');
        if (limbs.mouth) out.push('mouth');
        if (limbs.tail) out.push('tail');
        return out;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/lines-model.ts", ['cc', './config.ts'], function (exports) {
  var cclegacy, FIGHT_LINES;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_LINES = module.FIGHT_LINES;
    }],
    execute: function () {
      exports({
        crossStyle: crossStyle,
        emptyLinesMemory: emptyLinesMemory,
        lineStates: lineStates,
        lineStyle: lineStyle,
        tellColor: tellColor,
        windupPhase: windupPhase
      });
      cclegacy._RF.push({}, "bf1035SI+tJA7hwipGbnW2O", "lines-model", undefined); // Which of the 8 direction lines looks how, and where an attack is in its hold or strike. No engine import,
      var DIRS = exports('DIRS', ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);

      /** Where a wind-up is: holding the pose (p = 0..1 of the hold) or striking (p = 0..1 of the strike). */

      var clamp01 = function clamp01(v) {
        return v <= 0 ? 0 : v >= 1 ? 1 : v;
      };

      /**
       * The phase of a wind-up at fight time `timeMs`. `switchedAtMs` is the fight time of the last feint switch
       * of this wind-up (the page remembers it from the windupFeint event; null = none). Works for any hold and
       * strike length (tuned or scaled), because it only reads the wind-up's own times.
       */
      function windupPhase(w, timeMs, switchedAtMs) {
        if (timeMs >= w.strikeAtMs) {
          var _len = w.hitAtMs - w.strikeAtMs;
          return {
            phase: 'strike',
            p: _len > 0 ? clamp01((timeMs - w.strikeAtMs) / _len) : 1,
            holdStartMs: w.strikeAtMs,
            feintPose: false
          };
        }
        var feintPose = w.feintAtMs !== null;
        var start = !feintPose && switchedAtMs !== null && switchedAtMs >= w.startedAtMs ? switchedAtMs : w.startedAtMs;
        var end = feintPose ? w.feintAtMs : w.strikeAtMs;
        var len = end - start;
        return {
          phase: 'hold',
          p: len > 0 ? clamp01((timeMs - start) / len) : 1,
          holdStartMs: start,
          feintPose: feintPose
        };
      }

      /** What one line shows. `base` is the guard; the other fields are layers drawn on top. */

      /** What the page remembers from events, for the lines (fight times unless named real). */

      function emptyLinesMemory() {
        return {
          switchedAtMs: null,
          feintFrom: null,
          counterStartedAtMs: null,
          guardBreak: null,
          roar: null
        };
      }

      /** The 8 line states for the current fight state. `nowRealMs` = the page clock (fading effects). */
      function lineStates(f, mem, nowRealMs) {
        var m = f.monster;
        var w = m.windup;
        var staggered = m.phase === 'staggered';
        var roaring = !!mem.roar && !w && f.timeMs < mem.roar.atMs + mem.roar.ms;
        var ph = w ? windupPhase(w, f.timeMs, mem.switchedAtMs) : null;
        var left = w ? w.hitAtMs - f.timeMs : 0;
        return DIRS.map(function (dir) {
          var guarded = m.guard.indexOf(dir) >= 0;
          var base = staggered ? 'stagger' : roaring ? 'roar' : guarded ? 'guarded' : 'open';
          var attack = null;
          if (w && ph && w.dir === dir) {
            attack = {
              kind: w.kind,
              phase: ph.phase,
              p: ph.p,
              parryNow: w.kind !== 'unblockable' && left <= f.tuning.parryWindowMs,
              counter: mem.counterStartedAtMs === w.startedAtMs
            };
          }
          var feintGhost = 0;
          if (mem.feintFrom && mem.feintFrom.dir === dir) feintGhost = clamp01(1 - (nowRealMs - mem.feintFrom.atRealMs) / FIGHT_LINES.feintGhostMs);
          var guardBroken = 0;
          var gb = mem.guardBreak;
          if (gb && gb.dir === dir && f.timeMs < gb.untilMs) guardBroken = clamp01(1 - (f.timeMs - gb.atMs) / Math.max(1, gb.untilMs - gb.atMs));
          return {
            dir: dir,
            base: base,
            attack: attack,
            blocking: !!f.player.block && f.player.block.dir === dir,
            feintGhost: feintGhost,
            guardBroken: guardBroken
          };
        });
      }

      /** How one line is drawn: colours (r, g, b, alpha 0..255), widths, the word, the block bar. */

      var C = FIGHT_LINES.colors;
      var withAlpha = function withAlpha(c, a) {
        return [c[0], c[1], c[2], Math.round(Math.max(0, Math.min(255, a)))];
      };

      /** The tell colour of an attack (the fight page's colour meanings: red, purple, white; orange = counter). */
      function tellColor(kind, counter) {
        if (counter && kind === 'normal') return C.counter;
        return kind === 'unblockable' ? C.unblockable : kind === 'parryOnly' ? C.parryOnly : C.normal;
      }

      /** Style of one line. `flash` is 0..1 (the page's flashing clock): attack lines in the hold flash with it. */
      function lineStyle(s, flash) {
        var L = FIGHT_LINES;
        var line,
          head,
          width = L.width,
          dashed = false,
          word = '',
          wordColor = [0, 0, 0, 0];
        if (s.base === 'stagger') {
          line = C.staggerLine;
          head = C.staggerHead;
        } else if (s.base === 'roar') {
          line = withAlpha(C.roarLine, C.roarLine[3] * (0.4 + 0.6 * flash));
          head = line;
        } else if (s.base === 'guarded') {
          line = C.guardLine;
          head = C.guardHead;
        } else {
          line = C.openLine;
          head = C.openHead;
        }
        if (s.feintGhost > 0 && !s.attack) {
          line = withAlpha(C.feintGhost, C.feintGhost[3] * s.feintGhost);
          head = line;
          width = L.width + 2;
          dashed = true;
        }
        var a = s.attack;
        if (a) {
          var col = tellColor(a.kind, a.counter);
          if (a.phase === 'hold') {
            var alpha = 255 * (L.flashBase + L.flashSwing * (2 * flash - 1));
            line = withAlpha(col, alpha);
            width = L.width + (L.holdMaxWidth - L.width) * a.p;
          } else {
            line = withAlpha(col, 235);
            width = L.strikeWidth;
          }
          head = withAlpha(col, 255);
          if (a.parryNow && a.kind === 'normal') {
            line = withAlpha(C.parryNow, 245);
            head = C.parryNow;
          }
          if (a.parryNow && a.kind === 'parryOnly') head = C.parryNow;
          if (a.kind === 'unblockable') {
            word = 'DODGE';
            wordColor = C.unblockable;
          } else if (a.kind === 'parryOnly') {
            word = 'PARRY!';
            wordColor = a.parryNow ? C.parryNow : C.parryOnly;
          } else if (a.parryNow) {
            word = 'PARRY';
            wordColor = C.parryNow;
          } else if (a.counter) {
            word = 'COUNTER';
            wordColor = C.counter;
          }
        }
        var bar = null;
        if (s.blocking) bar = {
          color: C.block,
          broken: false
        };else if (s.guardBroken > 0) {
          bar = {
            color: withAlpha(C.guardBroken, C.guardBroken[3] * (0.3 + 0.7 * s.guardBroken)),
            broken: true
          };
          if (!a) {
            line = withAlpha(C.guardBroken, 120 * s.guardBroken + 40);
            head = line;
            dashed = true;
          }
        }
        return {
          line: line,
          head: head,
          width: width,
          dashed: dashed,
          word: word,
          wordColor: wordColor,
          bar: bar
        };
      }

      /** The centre crosshair: red-faint when the centre is open, blue when covered, gold-ish when staggered. */
      function crossStyle(f) {
        if (f.monster.phase === 'staggered') return C.staggerHead;
        return f.monster.guard.indexOf('C') >= 0 ? C.crossGuard : C.crossOpen;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/lines-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './config.ts', './gestures.ts', './lines-model.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Node, Layers, UITransform, Graphics, Color, makeLabel, FIGHT_LAYOUT, FIGHT_LINES, dirVector, emptyLinesMemory, lineStates, lineStyle, crossStyle;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Color = module.Color;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_LINES = module.FIGHT_LINES;
    }, function (module) {
      dirVector = module.dirVector;
    }, function (module) {
      emptyLinesMemory = module.emptyLinesMemory;
      lineStates = module.lineStates;
      lineStyle = module.lineStyle;
      crossStyle = module.crossStyle;
    }],
    execute: function () {
      cclegacy._RF.push({}, "631cebsaaNFUrpMv4tOUmT2", "lines-view", undefined);
      var col = function col(c) {
        return new Color(c[0], c[1], c[2], c[3]);
      };
      var LinesView = exports('LinesView', /*#__PURE__*/function () {
        function LinesView() {
          this.node = void 0;
          this.g = void 0;
          this.word = void 0;
          this.mem = emptyLinesMemory();
          /** The player's last strike for the streak or ring (real time). */
          this.fx = null;
        }
        var _proto = LinesView.prototype;
        _proto.build = function build(parent) {
          this.node = new Node('lines');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(this.node);
          this.g = this.node.addComponent(Graphics);
          this.g.lineCap = Graphics.LineCap.ROUND;
          this.word = makeLabel(this.node, '', FIGHT_LINES.wordFont, 0, 0);
          this.word.isBold = true;
        }

        /** A new fight: forget everything remembered from the last one. */;
        _proto.reset = function reset() {
          this.mem = emptyLinesMemory();
          this.fx = null;
        }

        /** `roarMs` = how long the boss roars after a stage change (its new stage's introMs). */;
        _proto.onEvent = function onEvent(e, realMs, roarMs) {
          switch (e.type) {
            case 'windupStart':
              this.mem.switchedAtMs = null;
              this.mem.counterStartedAtMs = e.riposte ? e.atMs : null;
              break;
            case 'windupFeint':
              this.mem.switchedAtMs = e.atMs;
              this.mem.feintFrom = {
                dir: e.from,
                atRealMs: realMs
              };
              break;
            case 'guardBreak':
              this.mem.guardBreak = {
                dir: e.dir,
                atMs: e.atMs,
                untilMs: e.untilMs
              };
              break;
            case 'stageChange':
              this.mem.roar = {
                atMs: e.atMs,
                ms: roarMs
              };
              break;
            case 'strike':
              this.fx = {
                dir: e.input === 'C' ? null : e.input,
                atRealMs: realMs
              };
              break;
          }
        };
        _proto.update = function update(f, realMs) {
          var g = this.g;
          g.clear();
          var flash = 0.5 + 0.5 * Math.sin(realMs / FIGHT_LINES.flashPeriodMs * Math.PI * 2);
          var cx = FIGHT_LAYOUT.monsterX,
            cy = FIGHT_LAYOUT.monsterY;
          this.word.node.active = false;
          for (var _iterator = _createForOfIteratorHelperLoose(lineStates(f, this.mem, realMs)), _step; !(_step = _iterator()).done;) {
            var s = _step.value;
            var st = lineStyle(s, flash);
            var v = dirVector(s.dir);
            var x0 = cx + v.x * FIGHT_LINES.startGap,
              y0 = cy + v.y * FIGHT_LINES.startGap;
            var x1 = cx + v.x * FIGHT_LINES.length,
              y1 = cy + v.y * FIGHT_LINES.length;
            g.lineWidth = st.width;
            g.strokeColor = col(st.line);
            if (st.dashed) {
              var n = 9;
              for (var i = 0; i < n; i++) {
                var a = i / n,
                  b = (i + 0.55) / n;
                g.moveTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a);
                g.lineTo(x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
              }
            } else {
              g.moveTo(x0, y0);
              g.lineTo(x1, y1);
            }
            g.stroke();
            // Arrowhead: two short strokes back from the tip.
            var ang = Math.atan2(v.y, v.x);
            g.lineWidth = Math.max(FIGHT_LINES.width, st.width * 0.8);
            g.strokeColor = col(st.head);
            g.moveTo(x1 + Math.cos(ang + Math.PI - FIGHT_LINES.headSpread) * FIGHT_LINES.headLength, y1 + Math.sin(ang + Math.PI - FIGHT_LINES.headSpread) * FIGHT_LINES.headLength);
            g.lineTo(x1, y1);
            g.lineTo(x1 + Math.cos(ang + Math.PI + FIGHT_LINES.headSpread) * FIGHT_LINES.headLength, y1 + Math.sin(ang + Math.PI + FIGHT_LINES.headSpread) * FIGHT_LINES.headLength);
            g.stroke();
            if (st.bar) {
              // The player's block: a bar across the line (a shield); broken = two halves knocked apart.
              var bx = cx + v.x * FIGHT_LINES.length * FIGHT_LINES.blockBarAt,
                by = cy + v.y * FIGHT_LINES.length * FIGHT_LINES.blockBarAt;
              var px = -v.y,
                py = v.x,
                h = FIGHT_LINES.blockBarLength / 2;
              g.lineWidth = FIGHT_LINES.blockBarWidth;
              g.strokeColor = col(st.bar.color);
              if (st.bar.broken) {
                var gap = 7,
                  tw = 0.35;
                g.moveTo(bx + px * gap, by + py * gap);
                g.lineTo(bx + (px + v.x * tw) * h, by + (py + v.y * tw) * h);
                g.moveTo(bx - px * gap, by - py * gap);
                g.lineTo(bx - (px - v.x * tw) * h, by - (py - v.y * tw) * h);
              } else {
                g.moveTo(bx + px * h, by + py * h);
                g.lineTo(bx - px * h, by - py * h);
              }
              g.stroke();
            }
            if (st.word) {
              this.word.node.active = true;
              this.word.string = st.word;
              this.word.color = col(st.wordColor);
              this.word.node.setPosition(cx + v.x * FIGHT_LINES.wordRadius, cy + v.y * FIGHT_LINES.wordRadius, 0);
            }
          }
          // Centre crosshair = the stab point (blue when the centre is covered).
          g.lineWidth = 3;
          g.strokeColor = col(crossStyle(f));
          g.circle(cx, cy, FIGHT_LINES.crossRadius);
          g.stroke();
          g.moveTo(cx - FIGHT_LINES.crossArm, cy);
          g.lineTo(cx + FIGHT_LINES.crossArm, cy);
          g.moveTo(cx, cy - FIGHT_LINES.crossArm);
          g.lineTo(cx, cy + FIGHT_LINES.crossArm);
          g.stroke();
          this.drawPlayerFx(g, realMs);
        }

        /** The player's slash as a white streak across the monster along the swipe; a stab as a widening ring. */;
        _proto.drawPlayerFx = function drawPlayerFx(g, realMs) {
          if (!this.fx) return;
          var t = (realMs - this.fx.atRealMs) / FIGHT_LINES.playerFxMs;
          if (t < 0 || t >= 1) return;
          var c = FIGHT_LINES.colors.playerFx;
          g.strokeColor = new Color(c[0], c[1], c[2], Math.round(c[3] * (1 - t)));
          g.lineWidth = 6;
          if (this.fx.dir === null) {
            g.circle(FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY, 16 + t * 60);
            g.stroke();
            return;
          }
          var v = dirVector(this.fx.dir);
          var r = FIGHT_LINES.length * 0.85;
          var a = -1 + t * 0.6,
            b = Math.min(1, -0.3 + t * 1.6);
          g.moveTo(FIGHT_LAYOUT.monsterX + v.x * r * a, FIGHT_LAYOUT.monsterY + v.y * r * a);
          g.lineTo(FIGHT_LAYOUT.monsterX + v.x * r * b, FIGHT_LAYOUT.monsterY + v.y * r * b);
          g.stroke();
        };
        _proto.destroy = function destroy() {
          if (this.node && this.node.isValid) this.node.destroy();
        };
        return LinesView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./boot.ts', './balance.ts', './bots.ts', './character.ts', './climb2.ts', './combat2.ts', './bots2.ts', './changes.ts', './character2.ts', './climb.ts', './combat.ts', './floors.ts', './monsters.ts', './skills.ts', './targets.ts', './tuning.ts', './floors2.ts', './monster.ts', './rng.ts', './save.ts', './types.ts', './flow.ts', './main.ts', './charsheet-model.ts', './charsheet-page.ts', './hit.ts', './portrait.ts', './ui-page.ts', './whats-new-text.ts', './whats-new.ts', './create-model.ts', './create-page.ts', './config.ts', './fight-page.ts', './frame.ts', './gestures.ts', './limb-pose.ts', './lines-model.ts', './lines-view.ts', './monster-view.ts', './player-pose.ts', './player-view.ts', './upright-cover.ts', './home-model.ts', './home-page.ts', './hub-model.ts', './hub-page.ts', './result-model.ts', './result-page.ts', './config2.ts', './tune-panel.ts', './tune-store.ts', './tune-values.ts', './clipboard.ts', './save-slot.ts', './storage.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/main.ts", ['cc', './boot.ts', './flow.ts'], function () {
  var cclegacy, startGame, flow;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      startGame = module.startGame;
    }, function (module) {
      flow = module.flow;
    }],
    execute: function () {
      cclegacy._RF.push({}, "0d607+5Cx1NBL6dz373YQcb", "main", undefined);

      // The game opens on the home page (Continue / New game); flow.ts moves between the pages.
      startGame(function () {
        return flow.homePage();
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/monster-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './monsters.ts', './config.ts', './limb-pose.ts', './lines-model.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, Color, Node, Layers, UITransform, Graphics, MONSTERS, FIGHT_LAYOUT, slotsOf, restTip, strikeSlot, holdTip, strikeTip, pullPoint, bodyLean, limbRoot, relaxShare, windupPhase, tellColor;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
    }, function (module) {
      MONSTERS = module.MONSTERS;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
    }, function (module) {
      slotsOf = module.slotsOf;
      restTip = module.restTip;
      strikeSlot = module.strikeSlot;
      holdTip = module.holdTip;
      strikeTip = module.strikeTip;
      pullPoint = module.pullPoint;
      bodyLean = module.bodyLean;
      limbRoot = module.limbRoot;
      relaxShare = module.relaxShare;
    }, function (module) {
      windupPhase = module.windupPhase;
      tellColor = module.tellColor;
    }],
    execute: function () {
      cclegacy._RF.push({}, "333beWLDNNMRaphAXY1eQtn", "monster-view", undefined);
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var STEEL = rgba(207, 211, 220);
      var WOOD = rgba(110, 76, 42);
      var BONE = rgba(232, 226, 207);
      var GOLDEN = rgba(170, 135, 55);
      var MonsterView = exports('MonsterView', /*#__PURE__*/function () {
        function MonsterView() {
          this.node = void 0;
          this.g = void 0;
          /** Where each limb's tip is now, in body radii from the monster centre (y up). */
          this.tips = {};
          /** The pose the striking limb started from (set when a hold begins, also at a feint's switch). */
          this.hold = null;
          this.switchedAtMs = null;
          this.lastRealMs = 0;
        }
        var _proto = MonsterView.prototype;
        _proto.build = function build(parent) {
          this.node = new Node('monster');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(this.node);
          this.g = this.node.addComponent(Graphics);
          this.g.lineCap = Graphics.LineCap.ROUND;
          this.g.lineJoin = Graphics.LineJoin.ROUND;
        };
        _proto.reset = function reset() {
          this.tips = {};
          this.hold = null;
          this.switchedAtMs = null;
        };
        _proto.onEvent = function onEvent(e) {
          if (e.type === 'windupStart') this.switchedAtMs = null;else if (e.type === 'windupFeint') this.switchedAtMs = e.atMs;
        };
        _proto.update = function update(f, realMs) {
          var g = this.g;
          g.clear();
          var m = f.monster;
          var type = MONSTERS[m.typeId];
          var limbs = type.looks.limbs;
          var r = FIGHT_LAYOUT.bodyRadius;
          var frameMs = Math.max(0, Math.min(100, realMs - this.lastRealMs));
          this.lastRealMs = realMs;

          // Which limb strikes, and where its tip is (body radii). The others relax toward rest.
          var w = m.windup;
          var striking = null;
          var lean = {
            x: 0,
            y: 0
          };
          var trail = null;
          for (var _iterator = _createForOfIteratorHelperLoose(slotsOf(limbs)), _step; !(_step = _iterator()).done;) {
            var s = _step.value;
            if (!this.tips[s]) this.tips[s] = restTip(s, realMs);
          }
          if (w) {
            var ph = windupPhase(w, f.timeMs, this.switchedAtMs);
            striking = strikeSlot(limbs, w.attackId, w.dir);
            if (!this.tips[striking]) this.tips[striking] = restTip(striking, realMs);
            if (!this.hold || this.hold.startMs !== ph.holdStartMs || this.hold.slot !== striking) {
              if (ph.phase === 'hold') this.hold = {
                startMs: ph.holdStartMs,
                slot: striking,
                from: _extends({}, this.tips[striking])
              };
            }
            if (ph.phase === 'hold') {
              this.tips[striking] = holdTip(this.hold ? this.hold.from : restTip(striking, realMs), w.dir, ph.p, r);
            } else {
              this.tips[striking] = strikeTip(w.dir, ph.p, r);
              var c = tellColor(w.kind, false);
              trail = {
                from: pullPoint(w.dir, r),
                to: this.tips[striking],
                color: rgba(c[0], c[1], c[2], 110)
              };
            }
            lean = bodyLean(w.dir, ph.phase, ph.p);
          } else {
            this.hold = null;
          }
          var k = relaxShare(frameMs);
          for (var _iterator2 = _createForOfIteratorHelperLoose(slotsOf(limbs)), _step2; !(_step2 = _iterator2()).done;) {
            var _s = _step2.value;
            if (_s === striking) continue;
            var t = this.tips[_s],
              rest = restTip(_s, realMs);
            this.tips[_s] = {
              x: t.x + (rest.x - t.x) * k,
              y: t.y + (rest.y - t.y) * k
            };
          }
          var stag = m.phase === 'staggered';
          var wob = stag ? Math.sin(realMs / 40) * 7 : 0;
          var x = FIGHT_LAYOUT.monsterX + wob + lean.x,
            y = FIGHT_LAYOUT.monsterY + lean.y;
          var body = this.bodyColor(type, f);
          var limbCol = rgba(Math.round(body.r * 0.8), Math.round(body.g * 0.8), Math.round(body.b * 0.8));

          // Tail and the limb that is not striking go behind the body; the striking one in front.
          var slots = slotsOf(limbs);
          for (var _iterator3 = _createForOfIteratorHelperLoose(slots), _step3; !(_step3 = _iterator3()).done;) {
            var _s2 = _step3.value;
            if (_s2 === 'tail' && _s2 !== striking) this.drawLimb(g, _s2, limbs, x, y, r, limbCol, body, false);
          }
          this.drawBody(g, type, x, y, r, body);
          if (trail) {
            g.strokeColor = trail.color;
            g.lineWidth = 5;
            g.moveTo(x + trail.from.x * r, y + trail.from.y * r);
            g.quadraticCurveTo(x, y, x + trail.to.x * r, y + trail.to.y * r);
            g.stroke();
          }
          for (var _iterator4 = _createForOfIteratorHelperLoose(slots), _step4; !(_step4 = _iterator4()).done;) {
            var _s3 = _step4.value;
            if (_s3 !== striking && _s3 !== 'tail') this.drawLimb(g, _s3, limbs, x, y, r, limbCol, body, false);
          }
          if (striking) this.drawLimb(g, striking, limbs, x, y, r, limbCol, body, true);
          this.drawEyes(g, f, x, y, r);
        };
        _proto.destroy = function destroy() {
          if (this.node && this.node.isValid) this.node.destroy();
        }

        // ---------------- body ----------------
        ;

        _proto.bodyColor = function bodyColor(type, f) {
          var _type$looks$color = type.looks.color,
            cr = _type$looks$color[0],
            cg = _type$looks$color[1],
            cb = _type$looks$color[2];
          if (f.monster.phase === 'staggered') return rgba(150, 110, 190);
          // A boss in a later stage turns redder.
          if (f.monster.stage > 0) return rgba(Math.min(255, cr + 90), Math.max(0, cg - 30), Math.max(0, cb - 30));
          return rgba(cr, cg, cb);
        };
        _proto.drawBody = function drawBody(g, type, x, y, r, body) {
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
              // the wings are its limbs
              g.circle(x, y, r * 0.5);
              g.fill();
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
              // three pairs of standing legs; the front pair are its striking limbs
              g.strokeColor = body;
              g.lineWidth = 7;
              for (var _i = 0, _arr = [-1, 1]; _i < _arr.length; _i++) {
                var sx = _arr[_i];
                for (var k = 1; k < 4; k++) {
                  var ly = y + r * (0.35 - k * 0.3);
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
              // the head and the tail are its limbs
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
              // the halberd is its weapon limb
              g.roundRect(x - r * 0.75, y - r * 0.9, r * 1.5, r * 1.4, 20);
              g.fill();
              g.circle(x, y + r * 0.55, r * 0.42);
              g.fill();
              tri(x - r * 0.4, y + r * 0.85, x - r * 0.15, y + r * 1.2, x - r * 0.05, y + r * 0.85);
              tri(x + r * 0.4, y + r * 0.85, x + r * 0.15, y + r * 1.2, x + r * 0.05, y + r * 0.85);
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
        };
        _proto.drawEyes = function drawEyes(g, f, x, y, r) {
          var m = f.monster;
          var ey = y + r * 0.12,
            ex = r * 0.3;
          if (m.phase === 'staggered') {
            // Crosses while staggered.
            g.strokeColor = rgba(30, 20, 40);
            g.lineWidth = 5;
            for (var _i2 = 0, _arr2 = [-ex, ex]; _i2 < _arr2.length; _i2++) {
              var sx = _arr2[_i2];
              g.moveTo(x + sx - 9, ey - 9);
              g.lineTo(x + sx + 9, ey + 9);
              g.moveTo(x + sx - 9, ey + 9);
              g.lineTo(x + sx + 9, ey - 9);
            }
            g.stroke();
            return;
          }
          // The tell's colour while winding up.
          var c = m.windup ? tellColor(m.windup.kind, false) : null;
          g.fillColor = c ? rgba(c[0], c[1], c[2]) : rgba(250, 245, 220);
          g.circle(x - ex, ey, 10);
          g.fill();
          g.circle(x + ex, ey, 10);
          g.fill();
        }

        // ---------------- limbs ----------------
        ;

        _proto.kindOf = function kindOf(slot, limbs) {
          if (slot === 'tail') return 'tail';
          return limbs[slot];
        };
        _proto.drawLimb = function drawLimb(g, slot, limbs, x, y, r, armCol, body, striking) {
          var kind = this.kindOf(slot, limbs);
          if (!kind) return;
          var root = limbRoot(slot),
            tip = this.tips[slot];
          var sx = x + root.x * r,
            sy = y + root.y * r;
          var hx = x + tip.x * r,
            hy = y + tip.y * r;
          var side = slot === 'left' ? -1 : 1;
          // Elbow: halfway, pushed outward and down a little (the prototype's bend).
          var ex = (sx + hx) / 2 + side * r * 0.18,
            ey = (sy + hy) / 2 - r * 0.1;
          var ang = Math.atan2(hy - ey, hx - ex);
          var hot = striking ? rgba(255, 222, 222) : BONE;
          var arm = function arm(width, color) {
            g.strokeColor = color;
            g.lineWidth = width;
            g.moveTo(sx, sy);
            g.quadraticCurveTo(ex, ey, hx, hy);
            g.stroke();
          };
          var fan = function fan(n, len, spread, width, color) {
            g.strokeColor = color;
            g.lineWidth = width;
            for (var i = 0; i < n; i++) {
              var a = ang + (n === 1 ? 0 : -spread + 2 * spread * i / (n - 1));
              g.moveTo(hx, hy);
              g.lineTo(hx + Math.cos(a) * len, hy + Math.sin(a) * len);
            }
            g.stroke();
          };
          var along = function along(d) {
            return {
              x: hx + Math.cos(ang) * d,
              y: hy + Math.sin(ang) * d
            };
          };
          switch (kind) {
            case 'claws':
              arm(r * 0.2, armCol);
              fan(3, r * 0.3, 0.45, 5, hot);
              break;
            case 'wing':
              {
                // Membrane from the shoulder to the wing tip and back to the body's flank, bone along the top.
                g.fillColor = rgba(Math.round(armCol.r * 0.85), Math.round(armCol.g * 0.85), Math.round(armCol.b * 0.85), 235);
                g.moveTo(sx, sy);
                g.quadraticCurveTo(ex, ey + r * 0.25, hx, hy);
                g.lineTo((sx + hx) / 2 + side * r * 0.1, (sy + hy) / 2 - r * 0.45);
                g.lineTo(x + side * r * 0.35, y - r * 0.3);
                g.close();
                g.fill();
                arm(r * 0.08, armCol);
                fan(1, r * 0.18, 0, 4, hot);
                break;
              }
            case 'blade':
              {
                arm(r * 0.2, armCol);
                var t = along(r * 0.85);
                g.strokeColor = STEEL;
                g.lineWidth = 7;
                g.moveTo(hx, hy);
                g.lineTo(t.x, t.y);
                g.stroke();
                g.strokeColor = WOOD;
                g.lineWidth = 7;
                g.moveTo(hx - Math.sin(ang) * r * 0.13, hy + Math.cos(ang) * r * 0.13);
                g.lineTo(hx + Math.sin(ang) * r * 0.13, hy - Math.cos(ang) * r * 0.13);
                g.stroke();
                break;
              }
            case 'shield':
              arm(r * 0.2, armCol);
              g.fillColor = rgba(120, 85, 45);
              g.strokeColor = rgba(185, 190, 200);
              g.lineWidth = 5;
              g.circle(hx, hy, r * 0.36);
              g.fill();
              g.stroke();
              g.fillColor = rgba(185, 190, 200);
              g.circle(hx, hy, r * 0.09);
              g.fill();
              break;
            case 'foot':
              arm(r * 0.22, armCol);
              fan(3, r * 0.22, 0.6, 6, striking ? hot : rgba(Math.min(255, body.r + 40), Math.min(255, body.g + 40), body.b));
              break;
            case 'tongue':
              if (Math.hypot(hx - sx, hy - sy) < r * 0.08) break; // rolled up in the mouth
              g.strokeColor = rgba(230, 110, 140);
              g.lineWidth = r * 0.09;
              g.moveTo(sx, sy);
              g.quadraticCurveTo(ex, ey, hx, hy);
              g.stroke();
              g.fillColor = rgba(240, 130, 160);
              g.circle(hx, hy, r * 0.12);
              g.fill();
              break;
            case 'leg':
              {
                // A long jointed leg: knee out and up, a sharp tip.
                var kx = (sx + hx) / 2 + side * r * 0.35,
                  ky = Math.max(sy, hy) + r * 0.35;
                g.strokeColor = armCol;
                g.lineWidth = r * 0.09;
                g.moveTo(sx, sy);
                g.lineTo(kx, ky);
                g.lineTo(hx, hy);
                g.stroke();
                var a = Math.atan2(hy - ky, hx - kx);
                g.strokeColor = hot;
                g.lineWidth = 4;
                g.moveTo(hx, hy);
                g.lineTo(hx + Math.cos(a) * r * 0.22, hy + Math.sin(a) * r * 0.22);
                g.stroke();
                break;
              }
            case 'fist':
              arm(r * 0.26, armCol);
              g.fillColor = rgba(Math.round(armCol.r * 0.85), Math.round(armCol.g * 0.85), Math.round(armCol.b * 0.85));
              g.circle(hx, hy, r * 0.25);
              g.fill();
              if (striking) {
                g.strokeColor = rgba(255, 222, 222, 180);
                g.lineWidth = 3;
                g.circle(hx, hy, r * 0.25);
                g.stroke();
              }
              break;
            case 'sword':
              {
                arm(r * 0.2, armCol);
                var _t = along(r * 1.2);
                g.strokeColor = STEEL;
                g.lineWidth = 6;
                g.moveTo(hx, hy);
                g.lineTo(_t.x, _t.y);
                g.stroke();
                g.strokeColor = GOLDEN;
                g.lineWidth = 8;
                g.moveTo(hx - Math.sin(ang) * r * 0.17, hy + Math.cos(ang) * r * 0.17);
                g.lineTo(hx + Math.sin(ang) * r * 0.17, hy - Math.cos(ang) * r * 0.17);
                g.stroke();
                break;
              }
            case 'fangs':
              {
                // The serpent's neck and head: the head travels, the neck follows.
                g.strokeColor = body;
                g.lineWidth = r * 0.3;
                g.moveTo(sx, sy);
                g.quadraticCurveTo(ex, ey, hx, hy);
                g.stroke();
                g.fillColor = rgba(Math.round(body.r * 0.85), Math.round(body.g * 0.85), Math.round(body.b * 0.85));
                g.circle(hx, hy, r * 0.27);
                g.fill();
                g.fillColor = BONE;
                for (var _i3 = 0, _arr3 = [-0.35, 0.35]; _i3 < _arr3.length; _i3++) {
                  var o = _arr3[_i3];
                  var bx = hx + Math.cos(ang + o) * r * 0.2,
                    by = hy + Math.sin(ang + o) * r * 0.2;
                  g.moveTo(bx - Math.sin(ang) * 4, by + Math.cos(ang) * 4);
                  g.lineTo(bx + Math.sin(ang) * 4, by - Math.cos(ang) * 4);
                  g.lineTo(bx + Math.cos(ang) * r * 0.2, by + Math.sin(ang) * r * 0.2);
                  g.close();
                  g.fill();
                }
                break;
              }
            case 'tail':
              {
                g.strokeColor = armCol;
                var steps = 4;
                for (var i = 0; i < steps; i++) {
                  // Tapering: thick at the root, thin at the tip.
                  var _a = i / steps,
                    b = (i + 1) / steps;
                  var p = function p(t) {
                    return {
                      x: (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * ex + t * t * hx,
                      y: (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * ey + t * t * hy
                    };
                  };
                  var pa = p(_a),
                    pb = p(b);
                  g.lineWidth = r * (0.26 - 0.05 * i);
                  g.moveTo(pa.x, pa.y);
                  g.lineTo(pb.x, pb.y);
                  g.stroke();
                }
                if (striking) {
                  g.fillColor = hot;
                  g.circle(hx, hy, r * 0.07);
                  g.fill();
                }
                break;
              }
            case 'hand':
              arm(r * 0.11, rgba(armCol.r, armCol.g, armCol.b, 220));
              fan(4, r * 0.42, 0.55, 3, rgba(225, 215, 255, 220));
              break;
            case 'halberd':
              {
                arm(r * 0.22, armCol);
                // A long pole through the hand, an axe blade and a spike at the far end.
                var back = along(-r * 0.45),
                  front = along(r * 1.3);
                g.strokeColor = WOOD;
                g.lineWidth = 8;
                g.moveTo(back.x, back.y);
                g.lineTo(front.x, front.y);
                g.stroke();
                var nx = -Math.sin(ang),
                  ny = Math.cos(ang);
                var b0 = along(r * 0.85),
                  b1 = along(r * 1.2);
                g.fillColor = rgba(185, 188, 198);
                g.moveTo(b0.x, b0.y);
                g.quadraticCurveTo(b0.x + nx * r * 0.55, b0.y + ny * r * 0.55, b1.x + nx * r * 0.5, b1.y + ny * r * 0.5);
                g.lineTo(b1.x, b1.y);
                g.close();
                g.fill();
                var tipPt = along(r * 1.55);
                g.strokeColor = STEEL;
                g.lineWidth = 5;
                g.moveTo(front.x, front.y);
                g.lineTo(tipPt.x, tipPt.y);
                g.stroke();
                break;
              }
          }
        };
        return MonsterView;
      }());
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
        naturalGuard: naturalGuard,
        onPlayerStrike: onPlayerStrike,
        restoreGuardAfterAttack: restoreGuardAfterAttack,
        setGuard: setGuard,
        startAttack: startAttack,
        startGap: startGap,
        stripGuard: stripGuard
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
        var st = currentStage(f);
        var gap = levelGapMs(m.level) * st.gapScale * f.tuning.monsterGapScale;
        if (st.gapJitter > 0) gap *= 1 + st.gapJitter * nextRandom(f);
        var total = Math.max(1, Math.round(gap));
        var half = Math.floor(total / 2);
        m.phase = 'recover';
        m.phaseUntilMs = f.timeMs + half;
        m.gapRestMs = total - half;
      }
      /** A guard with a running guard strip applied: `sides` covered inputs taken out, `first` first, then in order. */
      function stripGuard(f, guard) {
        var s = f.monster.guardStrip;
        var out = guard.slice();
        if (!s || f.timeMs >= s.untilMs) return out;
        var left = s.sides;
        var i = out.indexOf(s.first);
        if (i >= 0 && left > 0) {
          out.splice(i, 1);
          left--;
        }
        while (left > 0 && out.length > 0) {
          out.shift();
          left--;
        }
        return out;
      }

      /** Sets the guard (less any running guard strip) and tells the screen. */
      function setGuard(f, guard, reason, events) {
        var g = stripGuard(f, guard);
        f.monster.guard = g;
        events.push({
          type: 'guardChange',
          atMs: f.timeMs,
          guard: g.slice(),
          reason: reason
        });
      }

      /** The guard the monster would hold right now without any strip: none while staggered, an attack's own
       * guard during its wind-up, else its current guard set. */
      function naturalGuard(f) {
        var m = f.monster;
        if (m.phase === 'staggered') return [];
        var st = currentStage(f);
        if (m.windup) {
          var a = st.attacks.find(function (x) {
            return x.id === m.windup.attackId;
          });
          if (a && a.guardDuring) return a.guardDuring.slice();
        }
        return st.guardSets[m.guardSetIndex].slice();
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
      cclegacy._RF.push({}, "3d82dML5+dHjq+4ycdFJ95x", "monsters", undefined); // Monsters of floors 1 to 10, one per floor; floor 10 is a boss with two stages. Names, looks (limbs too), attack sets,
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
            color: [110, 140, 80],
            limbs: {
              left: 'claws',
              right: 'claws',
              mouth: null,
              tail: false,
              strikeWith: 'side'
            }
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
            color: [95, 80, 120],
            limbs: {
              left: 'wing',
              right: 'wing',
              mouth: null,
              tail: false,
              strikeWith: 'side'
            }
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
            color: [80, 160, 90],
            limbs: {
              left: 'shield',
              right: 'blade',
              mouth: null,
              tail: false,
              strikeWith: 'right',
              byAttack: {
                shieldBash: 'left'
              }
            }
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
            color: [150, 130, 70],
            limbs: {
              left: 'foot',
              right: 'foot',
              mouth: 'tongue',
              tail: false,
              strikeWith: 'side',
              byAttack: {
                spit: 'mouth'
              }
            }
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
            color: [70, 60, 60],
            limbs: {
              left: 'leg',
              right: 'leg',
              mouth: null,
              tail: false,
              strikeWith: 'side'
            }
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
          description: ['Slow, heavy punches from above; blocking them costs double stamina. Its guard is wide: three sides and the centre.', 'When it raises both arms (purple, a long pose) it drops its whole guard: hit it, then dodge the slam, which cannot be blocked.', 'Stone does not bleed.'],
          looks: {
            shape: 'golem',
            color: [130, 125, 120],
            limbs: {
              left: 'fist',
              right: 'fist',
              mouth: null,
              tail: false,
              strikeWith: 'side'
            }
          },
          maxHp: 380,
          immune: ['bleed'],
          // agent: stone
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
            color: [120, 130, 150],
            limbs: {
              left: 'fist',
              right: 'sword',
              mouth: null,
              tail: false,
              strikeWith: 'right'
            }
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
            color: [60, 120, 130],
            limbs: {
              left: null,
              right: null,
              mouth: 'fangs',
              tail: true,
              strikeWith: 'mouth',
              byAttack: {
                coil: 'tail'
              }
            }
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
          description: ['Most of its claws are feints: wait for the second pose. Its void grasp (purple) cannot be blocked: dodge.', 'It covers all but two sides and moves its guard almost every breath; it covers a side you hit twice.', 'A parried wraith stays stunned almost twice as long: parrying is the way to beat it. It has no blood to bleed.'],
          looks: {
            shape: 'wraith',
            color: [140, 120, 190],
            limbs: {
              left: 'hand',
              right: 'hand',
              mouth: null,
              tail: false,
              strikeWith: 'side'
            }
          },
          maxHp: 440,
          immune: ['bleed'],
          // agent: a ghost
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
            color: [90, 110, 70],
            limbs: {
              left: 'claws',
              right: 'halberd',
              mouth: null,
              tail: false,
              strikeWith: 'right'
            }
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

System.register("chunks:///_virtual/player-pose.ts", ['cc', './config.ts', './gestures.ts'], function (exports) {
  var cclegacy, FIGHT_FIGURE, dirVector;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_FIGURE = module.FIGHT_FIGURE;
    }, function (module) {
      dirVector = module.dirVector;
    }],
    execute: function () {
      exports('playerPose', playerPose);
      cclegacy._RF.push({}, "2ade7SVqblOJbk6tttatz+P", "player-pose", undefined); // The player figure's pose (Eric's prototype, 2026-12-08: head, shoulders, sword in hand at the bottom of
      var F = FIGHT_FIGURE;
      var ease = function ease(t) {
        var c = t <= 0 ? 0 : t >= 1 ? 1 : t;
        return 1 - (1 - c) * (1 - c);
      };
      var fade = function fade(atMs, now, ms) {
        return atMs === null || now < atMs ? 0 : Math.max(0, 1 - (now - atMs) / ms);
      };
      function playerPose(i) {
        var s = F.size;
        var rest = {
          x: F.hand.x * s,
          y: F.hand.y * s
        };
        var centre = {
          x: F.swingCentre.x * s,
          y: F.swingCentre.y * s
        };
        var hand = rest,
          swordAngle = F.restAngle,
          guardGrip = false,
          swing = null;
        var a = i.lastAttack;
        var since = a ? i.nowMs - a.atMs : Infinity;
        if (i.stunned) {
          hand = rest;
          swordAngle = F.stunAngle;
        } else if (i.blockDir) {
          var v = dirVector(i.blockDir);
          hand = {
            x: centre.x + v.x * F.blockReach * s,
            y: centre.y + v.y * F.blockReach * s
          };
          swordAngle = Math.atan2(v.y, v.x) + Math.PI / 2;
          guardGrip = true;
        } else if (a && a.kind === 'slash' && a.dir && since >= 0 && since < F.slashMs) {
          var t = ease(since / F.slashMs);
          var _v = dirVector(a.dir);
          var th = Math.atan2(_v.y, _v.x);
          var r = F.swingReach * s;
          hand = {
            x: centre.x + _v.x * r * (2 * t - 1),
            y: centre.y + _v.y * r * (2 * t - 1)
          };
          swordAngle = th + F.swingArc * (1 - t);
          swing = t;
        } else if (a && a.kind === 'stab' && since >= 0 && since < F.stabMs) {
          var _t = since / F.stabMs;
          var out = _t < 0.4 ? ease(_t / 0.4) : 1 - ease((_t - 0.4) / 0.6);
          hand = {
            x: rest.x * (1 - out),
            y: rest.y + F.thrustReach * s * out
          };
          swordAngle = F.restAngle + (Math.PI / 2 - F.restAngle) * out;
        }
        var hurt = fade(i.hitAtMs, i.nowMs, F.flinchMs);
        var shake = hurt > 0 ? Math.sin(i.nowMs / 18) * F.flinch * hurt : 0;
        var lean = i.dodgeSide ? i.dodgeSide === 'left' ? -1 : 1 : 0;
        return {
          offset: {
            x: lean * F.dodgeLean + shake,
            y: hurt > 0 ? -hurt * F.flinch : 0
          },
          tilt: lean === 0 ? 0 : -lean * F.dodgeTilt,
          hand: hand,
          swordAngle: swordAngle,
          guardGrip: guardGrip,
          swing: swing,
          parryFlash: fade(i.parryAtMs, i.nowMs, F.parryFlashMs),
          hurt: hurt
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/player-view.ts", ['cc', './config.ts', './player-pose.ts'], function (exports) {
  var cclegacy, Node, Layers, UITransform, Graphics, Color, FIGHT_LAYOUT, FIGHT_FIGURE, playerPose;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Color = module.Color;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_FIGURE = module.FIGHT_FIGURE;
    }, function (module) {
      playerPose = module.playerPose;
    }],
    execute: function () {
      cclegacy._RF.push({}, "1cb7fTSGpZDT7wk2VfCX12m", "player-view", undefined);
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var PlayerView = exports('PlayerView', /*#__PURE__*/function () {
        function PlayerView() {
          this.node = void 0;
          this.g = void 0;
          this.lastAttack = null;
          this.hitAtMs = null;
          this.parryAtMs = null;
        }
        var _proto = PlayerView.prototype;
        _proto.build = function build(parent) {
          this.node = new Node('player');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(this.node);
          this.g = this.node.addComponent(Graphics);
          this.g.lineCap = Graphics.LineCap.ROUND;
        };
        _proto.reset = function reset() {
          this.lastAttack = null;
          this.hitAtMs = null;
          this.parryAtMs = null;
        };
        _proto.onEvent = function onEvent(e, realMs) {
          if (e.type === 'strike') this.lastAttack = {
            kind: e.attack === 'stab' || e.input === 'C' ? 'stab' : 'slash',
            dir: e.input === 'C' ? null : e.input,
            atMs: realMs
          };else if (e.type === 'monsterHit' || e.type === 'guardBreak') this.hitAtMs = realMs;else if (e.type === 'parried') this.parryAtMs = realMs;
        };
        _proto.update = function update(f, realMs) {
          var p = f.player;
          var pose = playerPose({
            nowMs: realMs,
            lastAttack: this.lastAttack,
            blockDir: p.block ? p.block.dir : null,
            dodgeSide: p.dodge ? p.dodge.side : null,
            stunned: p.stunUntilMs > f.timeMs,
            hitAtMs: this.hitAtMs,
            parryAtMs: this.parryAtMs
          });
          var g = this.g;
          g.clear();
          var s = FIGHT_FIGURE.size;
          var ox = FIGHT_FIGURE.x + pose.offset.x,
            oy = FIGHT_FIGURE.y + pose.offset.y;
          // Rotate a point of the figure (origin = middle of the shoulders' base) by the dodge tilt.
          var c = Math.cos(pose.tilt),
            sn = Math.sin(pose.tilt);
          var at = function at(x, y) {
            return {
              x: ox + x * c - y * sn,
              y: oy + x * sn + y * c
            };
          };
          var red = pose.hurt;
          var tint = function tint(r, gg, b) {
            return rgba(Math.round(r + (230 - r) * red * 0.6), Math.round(gg * (1 - red * 0.5)), Math.round(b * (1 - red * 0.5)));
          };

          // Shoulders: a half ellipse (polygon so it can tilt).
          g.fillColor = tint(45, 58, 82);
          var n = 20;
          for (var i = 0; i <= n; i++) {
            var a = Math.PI * i / n;
            var q = at(Math.cos(a) * 0.9 * s, Math.sin(a) * 0.55 * s);
            if (i === 0) g.moveTo(q.x, q.y);else g.lineTo(q.x, q.y);
          }
          g.close();
          g.fill();
          // Head and hair.
          var head = at(0, 0.62 * s);
          g.fillColor = tint(216, 176, 140);
          g.circle(head.x, head.y, 0.32 * s);
          g.fill();
          g.fillColor = tint(59, 42, 30);
          for (var _i = 0; _i <= n; _i++) {
            var _a = Math.PI * 0.02 + Math.PI * 0.96 * _i / n;
            var _q = at(Math.cos(_a) * 0.33 * s, 0.66 * s + Math.sin(_a) * 0.33 * s);
            if (_i === 0) g.moveTo(_q.x, _q.y);else g.lineTo(_q.x, _q.y);
          }
          g.close();
          g.fill();

          // Sword: from the hand (or centred on it for a block), a crossguard at the hand.
          var hand = at(pose.hand.x, pose.hand.y);
          var ang = pose.swordAngle + pose.tilt;
          var len = FIGHT_FIGURE.swordLength * s;
          var ux = Math.cos(ang),
            uy = Math.sin(ang);
          var back = pose.guardGrip ? 0.35 * len : 0;
          var b0 = {
            x: hand.x - ux * back,
            y: hand.y - uy * back
          };
          var b1 = {
            x: hand.x + ux * (len - back),
            y: hand.y + uy * (len - back)
          };
          if (pose.swing !== null) {
            // A faint trail of the blade tip behind a slash.
            g.strokeColor = rgba(255, 255, 255, Math.round(120 * (1 - pose.swing)));
            g.lineWidth = 10;
            g.moveTo(b1.x - ux * 30, b1.y - uy * 30);
            g.lineTo(b1.x, b1.y);
            g.stroke();
          }
          var gold = pose.parryFlash;
          if (gold > 0) {
            g.strokeColor = rgba(255, 215, 70, Math.round(200 * gold));
            g.lineWidth = 18;
            g.moveTo(b0.x, b0.y);
            g.lineTo(b1.x, b1.y);
            g.stroke();
          }
          g.strokeColor = gold > 0.3 ? rgba(255, 235, 150) : rgba(204, 204, 221);
          g.lineWidth = 8;
          g.moveTo(b0.x, b0.y);
          g.lineTo(b1.x, b1.y);
          g.stroke();
          g.strokeColor = rgba(168, 135, 58);
          g.lineWidth = 8;
          var gx = -uy * 0.12 * s,
            gy = ux * 0.12 * s;
          g.moveTo(hand.x - gx, hand.y - gy);
          g.lineTo(hand.x + gx, hand.y + gy);
          g.stroke();
        };
        _proto.destroy = function destroy() {
          if (this.node && this.node.isValid) this.node.destroy();
        };
        return PlayerView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/portrait.ts", ['cc'], function (exports) {
  var cclegacy, Color;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
    }],
    execute: function () {
      exports('drawPortrait', drawPortrait);
      cclegacy._RF.push({}, "bbf3awoJa1CbLUjmmfFsDjX", "portrait", undefined);
      var c = function c(r, g, b) {
        return new Color(r, g, b, 255);
      };

      /** Skin (or scale) colours per race, one per skin index. */
      var SKIN = {
        human: [c(240, 205, 170), c(205, 160, 120), c(150, 105, 75), c(95, 65, 45)],
        orc: [c(110, 150, 80), c(85, 125, 70), c(140, 135, 85), c(95, 100, 110)],
        elf: [c(245, 225, 205), c(225, 200, 175), c(190, 200, 215), c(170, 145, 120)],
        lizardfolk: [c(80, 150, 90), c(60, 120, 130), c(150, 140, 60), c(140, 70, 60)],
        dwarf: [c(235, 190, 160), c(200, 150, 115), c(160, 115, 85), c(120, 90, 70)]
      };
      var HAIR = [c(60, 40, 30), c(200, 160, 70), c(150, 60, 40), c(220, 220, 225)];
      var OUTFIT = [c(120, 90, 60), c(60, 80, 130), c(110, 40, 50)];

      /** Draws the figure centred at (x, y); `s` = scale (1 = about 300 px tall). */
      function drawPortrait(g, x, y, s, race, gender, a) {
        var skin = SKIN[race][a.skin % 4];
        var hair = HAIR[a.hair % 4];
        var cloth = OUTFIT[a.outfit % 3];
        var wide = race === 'dwarf' ? 1.25 : race === 'orc' ? 1.15 : 1;
        var tall = race === 'dwarf' ? 0.82 : race === 'elf' ? 1.08 : 1;
        // Body (outfit)
        g.fillColor = cloth;
        var bw = 120 * s * wide,
          bh = 140 * s * tall;
        g.roundRect(x - bw / 2, y - 130 * s, bw, bh, 26 * s);
        g.fill();
        if (gender === 'female') {
          g.moveTo(x - bw / 2, y - 130 * s);
          g.lineTo(x + bw / 2, y - 130 * s);
          g.lineTo(x, y - 175 * s);
          g.close();
          g.fill();
        }
        // Head
        var hy = y + 50 * s * tall;
        var hr = 52 * s;
        g.fillColor = skin;
        if (race === 'lizardfolk') {
          g.ellipse(x, hy, hr * 1.1, hr * 0.9);
          g.fill();
          g.ellipse(x, hy - hr * 0.35, hr * 0.7, hr * 0.45);
          g.fill();
        } else {
          g.circle(x, hy, hr);
          g.fill();
        }
        if (race === 'elf') {
          // ears
          g.moveTo(x - hr * 0.9, hy + 5 * s);
          g.lineTo(x - hr * 1.5, hy + 30 * s);
          g.lineTo(x - hr * 0.8, hy - 10 * s);
          g.close();
          g.fill();
          g.moveTo(x + hr * 0.9, hy + 5 * s);
          g.lineTo(x + hr * 1.5, hy + 30 * s);
          g.lineTo(x + hr * 0.8, hy - 10 * s);
          g.close();
          g.fill();
        }
        if (race === 'orc') {
          // tusks
          g.fillColor = c(240, 235, 210);
          g.moveTo(x - 18 * s, hy - 30 * s);
          g.lineTo(x - 12 * s, hy - 12 * s);
          g.lineTo(x - 24 * s, hy - 16 * s);
          g.close();
          g.fill();
          g.moveTo(x + 18 * s, hy - 30 * s);
          g.lineTo(x + 12 * s, hy - 12 * s);
          g.lineTo(x + 24 * s, hy - 16 * s);
          g.close();
          g.fill();
        }
        // Hair (lizardfolk: a crest of the same colour)
        g.fillColor = hair;
        switch (a.hair % 4) {
          case 0:
            g.roundRect(x - hr, hy + hr * 0.35, hr * 2, hr * 0.7, 18 * s);
            g.fill();
            break;
          // short
          case 1:
            g.roundRect(x - hr * 1.05, hy - hr * 0.9, hr * 0.4, hr * 1.7, 12 * s);
            g.fill();
            g.roundRect(x + hr * 0.65, hy - hr * 0.9, hr * 0.4, hr * 1.7, 12 * s);
            g.fill();
            g.roundRect(x - hr, hy + hr * 0.4, hr * 2, hr * 0.6, 18 * s);
            g.fill();
            break;
          // long
          case 2:
            g.circle(x, hy + hr * 1.05, hr * 0.38);
            g.fill();
            g.roundRect(x - hr, hy + hr * 0.4, hr * 2, hr * 0.5, 18 * s);
            g.fill();
            break;
          // bald
        }

        if (race === 'dwarf' && gender === 'male') {
          g.fillColor = hair;
          g.moveTo(x - hr * 0.8, hy - hr * 0.3);
          g.lineTo(x + hr * 0.8, hy - hr * 0.3);
          g.lineTo(x, hy - hr * 1.5);
          g.close();
          g.fill();
        }
        // Eyes (face index = eye style)
        g.fillColor = c(30, 25, 30);
        var ey = hy + 8 * s,
          ex = 18 * s;
        switch (a.face % 4) {
          case 0:
            g.circle(x - ex, ey, 6 * s);
            g.fill();
            g.circle(x + ex, ey, 6 * s);
            g.fill();
            break;
          case 1:
            g.rect(x - ex - 8 * s, ey - 2 * s, 16 * s, 5 * s);
            g.fill();
            g.rect(x + ex - 8 * s, ey - 2 * s, 16 * s, 5 * s);
            g.fill();
            break;
          case 2:
            g.ellipse(x - ex, ey, 8 * s, 5 * s);
            g.fill();
            g.ellipse(x + ex, ey, 8 * s, 5 * s);
            g.fill();
            break;
          default:
            g.circle(x - ex, ey, 6 * s);
            g.fill();
            g.circle(x + ex, ey, 6 * s);
            g.fill();
            g.fillColor = c(160, 60, 60);
            g.rect(x - 10 * s, hy - 25 * s, 20 * s, 4 * s);
            g.fill();
            break;
        }
        // Sword at the side
        g.strokeColor = c(200, 200, 215);
        g.lineWidth = 6 * s;
        g.moveTo(x + bw / 2 + 18 * s, y - 150 * s);
        g.lineTo(x + bw / 2 + 18 * s, y + 10 * s);
        g.stroke();
        g.strokeColor = c(150, 120, 60);
        g.lineWidth = 6 * s;
        g.moveTo(x + bw / 2, y - 110 * s);
        g.lineTo(x + bw / 2 + 36 * s, y - 110 * s);
        g.stroke();
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/result-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character2.ts', './floors2.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, CHARACTER, SKILL_UNLOCKS, floorInfo;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CHARACTER = module.CHARACTER;
      SKILL_UNLOCKS = module.SKILL_UNLOCKS;
    }, function (module) {
      floorInfo = module.floorInfo;
    }],
    execute: function () {
      exports('resultView', resultView);
      cclegacy._RF.push({}, "90ec80P9gJIZaf4q89zaIoA", "result-model", undefined);
      var SAVE_FAILED_TEXT = exports('SAVE_FAILED_TEXT', 'Could not save on this device. Progress since the last save may be lost.');
      function skillName(id) {
        var u = SKILL_UNLOCKS.find(function (s) {
          return s.id === id;
        });
        return u ? u.name + ' (' + u.combo + ')' : id;
      }
      function resultView(o, saved) {
        var info = floorInfo(o.floor);
        var warning = saved ? '' : SAVE_FAILED_TEXT;
        if (!o.won) {
          return {
            title: 'You fell',
            won: false,
            lines: ['Floor ' + o.floor + ': ' + info.name + ' won this time.', 'You keep all your EXP and gold.', 'Try the floor again, or go back to the hub.'],
            buttons: [{
              id: 'retry',
              label: 'Retry floor ' + o.floor
            }, {
              id: 'hub',
              label: 'Hub'
            }],
            warning: warning
          };
        }
        var c = o.character;
        var lines = ['Floor ' + o.floor + ' cleared' + (o.firstClear ? ' (first time)' : ''), '+' + o.xpGained + ' EXP   +' + o.goldGained + ' gold'];
        if (o.levelsGained > 0) {
          lines.push('Level up! Now level ' + c.level + ' (+' + o.levelsGained * CHARACTER.statPointsPerLevel + ' stat points, +' + o.levelsGained * CHARACTER.perkPointsPerLevel + ' perk point' + (o.levelsGained > 1 ? 's' : '') + ')');
        }
        for (var _iterator = _createForOfIteratorHelperLoose(o.skillsUnlocked), _step; !(_step = _iterator()).done;) {
          var id = _step.value;
          lines.push('New skill: ' + skillName(id));
        }
        if (o.bossPerkPoints > 0) lines.push('Boss beaten for the first time: +' + o.bossPerkPoints + ' perk point');
        var last = o.floor >= CHARACTER.floorCount;
        var buttons = last ? [] : [{
          id: 'next',
          label: 'Next: floor ' + o.next
        }];
        buttons.push({
          id: 'hub',
          label: 'Hub'
        });
        return {
          title: 'Victory',
          won: true,
          lines: lines,
          buttons: buttons,
          warning: warning
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/result-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './ui-page.ts', './result-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, UI, UiPage, resultView;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      resultView = module.resultView;
    }],
    execute: function () {
      cclegacy._RF.push({}, "b35585PUJBBULh0S2WL6Z0V", "result-page", undefined); // After a floor fight: a win shows EXP, gold, level-ups, new skills and the floor cleared (Next floor / Hub);
      var ResultPage = exports('ResultPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(ResultPage, _UiPage);
        function ResultPage(outcome, saved, on) {
          var _this;
          _this = _UiPage.call(this) || this;
          _this.outcome = outcome;
          _this.saved = saved;
          _this.on = on;
          return _this;
        }

        /** Debug handle for browser checks. */
        var _proto = ResultPage.prototype;
        _proto.press = function press(id) {
          if (id === 'next') this.on.next(this.outcome.next);else if (id === 'retry') this.on.retry(this.outcome.floor);else this.on.hub();
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = resultView(this.outcome, this.saved);
          this.label(v.title, 90, 0, 470, v.won ? UI.gold : UI.red);
          v.lines.forEach(function (line, i) {
            return _this2.label(line, i === 0 ? 32 : 28, 0, 340 - i * 56, i === 0 ? UI.text : UI.text);
          });
          if (v.warning) this.label(v.warning, 22, 0, -140, UI.red);
          v.buttons.forEach(function (b, i) {
            return _this2.button(0, -250 - i * 125, 480, 104, b.label, function () {
              return _this2.press(b.id);
            }, {
              primary: i === 0
            });
          });
        };
        _createClass(ResultPage, [{
          key: "view",
          get: function get() {
            return resultView(this.outcome, this.saved);
          }
        }]);
        return ResultPage;
      }(UiPage));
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
        hasSave: hasSave,
        loadCharacter: loadCharacter,
        saveCharacter: saveCharacter
      });
      cclegacy._RF.push({}, "68fe2J1Rx5LHbbj7ks/jbeR", "save-slot", undefined); // The one character save slot on this device, through platform/storage.ts. Before each save the current
      var SAVE_KEY = exports('SAVE_KEY', 'karaya.save.v1');
      var BACKUP_KEY = exports('BACKUP_KEY', 'karaya.save.v1.backup');

      /** Where a load came from: the main slot, the backup (main was bad or missing), or nothing usable. */

      /**
       * Saves the character; the previous save, if it still reads as a good character, becomes the backup.
       * Returns true only if the new save reads back exactly as written (a full or refusing store gives false;
       * the page then tells the player).
       */
      function saveCharacter(c, store) {
        if (store === void 0) {
          store = storage;
        }
        try {
          var prev = store.get(SAVE_KEY);
          if (prev !== null && deserialize(prev).ok) store.set(BACKUP_KEY, prev);
          var text = serialize(c);
          if (store.set(SAVE_KEY, text) === false) return false;
          return store.get(SAVE_KEY) === text;
        } catch (_unused) {
          return false;
        }
      }

      /** True if a save (main or backup) can be loaded: the home page offers Continue. */
      function hasSave(store) {
        if (store === void 0) {
          store = storage;
        }
        return loadCharacter(store).character !== null;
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
  var _createForOfIteratorHelperLoose, _extends, cclegacy, cleanName, statPointsSpent, statPointsEarned, perkPointsSpent, APPEARANCE_KEYS, xpToNext, PERK_IDS, perkPointsEarned, SAVE_VERSION, GENDERS, RACES, CHARACTER, STAT_IDS, SKILL_UNLOCKS, PERKS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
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
        // 1 -> 2: gold arrives; an old character starts with none.
        1: function _(old) {
          return isObject(old) ? _extends({}, old, {
            gold: 0
          }) : old;
        }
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
        var goldN = num(d.gold);
        if (goldN === null) return bad('gold');
        var gold = clampInt(goldN, 0, CHARACTER.goldMax);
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
            highestFloorCleared: highestFloorCleared,
            gold: gold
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
      cclegacy._RF.push({}, "cb2c8CETKhGp65WO6aSCbDE", "skills", undefined); // Skills = 3-input combos (outline v0.2 section 3.3: all ten). Combos, unlock levels (data/character.ts
      // SKILL_UNLOCKS), the effect in words, the upgrade step and max rank are the outline's; every other number
      // (damage multipliers, crit bonus, stamina cost, recovery, effect sizes the outline leaves open) is an
      // agent's starting value, marked "agent" and listed in games/karaya/docs/guesses.md. Arrows map to
      // directions: up = N, down = S, left = W, right = E, up-left = NW, up-right = NE, down-left = SW,
      // down-right = SE; centre tap = C. Effects are general mechanics in combat.ts (types.ts SkillStrike,
      // SkillEffects), not code per skill.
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
      }, {
        id: 'shieldBreaker',
        name: 'Shield Breaker',
        combo: ['N', 'N', 'S'],
        // outline: ↑ ↑ ↓
        maxRank: 5,
        staminaCost: 15,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'slash',
          hits: 1,
          damageMult: 1.2,
          // agent
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          // the strip comes first, so a covered hit side is opened by it
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        },
        // outline: "removes 2 guard directions for 3 s", "+1 s/rank"
        effects: {
          guardStrip: {
            sides: 2,
            ms: 3000,
            msPerRank: 1000
          }
        }
      }, {
        id: 'whirlwind',
        name: 'Whirlwind',
        combo: ['W', 'N', 'E'],
        // outline: ← ↑ →
        maxRank: 5,
        staminaCost: 20,
        // agent
        recoveryMs: 500,
        // agent
        strike: {
          attack: 'slash',
          hits: 1,
          allSides: true,
          // outline: "hits all 8 sides at once"
          damageMult: 0.35,
          // agent: each of the 8 sides
          damageMultPerRank: 0.035,
          // outline: +10% damage per rank (10% of 0.35)
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        }
      }, {
        id: 'bleedingEdge',
        name: 'Bleeding Edge',
        combo: ['NE', 'SW', 'C'],
        // outline: ↗ ↙ ●
        maxRank: 5,
        staminaCost: 15,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'stab',
          hits: 1,
          damageMult: 1,
          // agent
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        },
        // outline: "bleed damage over 5 s", "+bleed/rank"; agent: 5 ticks of 0.6 x stab (5 HP), +0.15 x stab per rank
        effects: {
          bleed: {
            ticks: 5,
            everyMs: 1000,
            damageMult: 0.6,
            damageMultPerRank: 0.15
          }
        }
      }, {
        id: 'ironWall',
        name: 'Iron Wall',
        combo: ['S', 'S', 'C'],
        // outline: ↓ ↓ ●
        maxRank: 5,
        staminaCost: 20,
        // agent
        recoveryMs: 300,
        // agent
        strike: {
          attack: 'stab',
          hits: 0,
          // agent: a stance, no hit
          damageMult: 0,
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        },
        // outline: "3 s perfect block on all sides", "+0.5 s/rank"
        effects: {
          wall: {
            ms: 3000,
            msPerRank: 500
          }
        }
      }, {
        id: 'arcaneBlade',
        name: 'Arcane Blade',
        combo: ['NW', 'NE', 'C'],
        // outline: ↖ ↗ ●
        maxRank: 5,
        staminaCost: 20,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'magic',
          // outline: "magic damage"
          hits: 1,
          damageMult: 1.5,
          // agent
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: true,
          // agent: magic passes the guard
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true,
          intWeight: 3,
          // outline: "scales with INT"; agent: INT's skill bonus counts 3 times
          intWeightPerRank: 0.5 // outline: "+INT scaling" per rank; agent: +0.5 times
        }
      }, {
        id: 'executioner',
        name: 'Executioner',
        combo: ['S', 'C', 'N'],
        // outline: ↓ ● ↑
        maxRank: 5,
        staminaCost: 15,
        // agent
        recoveryMs: 400,
        // agent
        strike: {
          attack: 'slash',
          hits: 1,
          damageMult: 1,
          // agent: a plain slash above the threshold
          damageMultPerRank: 0,
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: false,
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true,
          // outline: "huge damage to enemies below 25% HP", "+threshold"; agent: x4, +5 % threshold per rank
          execute: {
            belowHpShare: 0.25,
            belowHpSharePerRank: 0.05,
            damageMult: 4
          }
        }
      }, {
        id: 'abyssBreaker',
        name: 'Abyss Breaker',
        combo: ['W', 'E', 'C'],
        // outline: ← → ●
        maxRank: 5,
        staminaCost: 30,
        // agent
        recoveryMs: 600,
        // agent
        usesPerFight: 1,
        // outline: "1 per fight"
        strike: {
          attack: 'slash',
          hits: 1,
          damageMult: 5,
          // agent: "big damage"
          damageMultPerRank: 1,
          // outline: "+damage" per rank; agent: +20 % of rank 1
          critBonus: 0,
          critBonusPerRank: 0,
          ignoresGuardOnHitSide: true,
          // agent: an ultimate is not stopped by the guard
          stunMs: 0,
          stunMsPerRank: 0,
          stunNeedsOpenHit: true
        }
      }]);

      /** Ranks a new fight uses when the caller gives none: the three MVP skills at rank 1 (agent; the practice
       * fighter and the balance targets use these). A character's fight passes its own ranks. */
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

      /** Stores the value; false if it could not be kept (full, forbidden, or no storage at all). */
      function set(key, value) {
        try {
          var w = wxApi();
          if (w) {
            w.setStorageSync(key, value);
            return true;
          }
          var s = local();
          if (!s) return false;
          s.setItem(key, value);
          return true;
        } catch (_unused3) {
          return false; // full or forbidden: the value is not kept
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
  var _extends, _createClass, cclegacy, Color, Node, Layers, UITransform, Graphics, makeLabel, copyText, TUNE_LAYOUT, TUNE_SLIDERS, tuneValues, resetTuneValues, setTuneValue, defaultTuneValues, valueAtFraction, changesText, changedLines, formatValue, fractionOf, coreChanged, coreNote;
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
      coreNote = module.coreNote;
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
          this.fightRunning = true;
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
        }

        /**
         * @param fightRunning true while a fight runs (a changed fight value restarts it on Close); false on the end
         * screen, where nothing restarts and the panel says the changes apply to the next fight.
         */;
        _proto.open = function open(fightRunning) {
          if (fightRunning === void 0) {
            fightRunning = true;
          }
          if (this.isOpen) return;
          this.fightRunning = fightRunning;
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
          var changedNow = this.openedWith !== null && coreChanged(this.openedWith, v);
          var note = coreNote(changedNow, this.fightRunning);
          var header = 'Changed (name: default → value)' + (note ? ', ' + note + ':' : ':');
          this.changesLabel.string = lines.length ? header + '\n' + lines.join('\n') : 'Nothing changed: all values at default.' + (note ? '\n' + note[0].toUpperCase() + note.slice(1) + '.' : '');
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
        coreNote: coreNote,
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

      /**
       * What the panel says about changed fight values (empty = nothing to say): during a fight they restart it
       * on Close; on the end screen nothing restarts, they apply to the next fight.
       */
      function coreNote(coreValuesChanged, fightRunning) {
        if (!coreValuesChanged) return '';
        return fightRunning ? 'a new fight starts when you close' : 'fight changes apply to the next fight';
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
      /** Base of a hit: slash and stab are the player's two attacks; magic is skill-only (Arcane Blade). */
      /** Lasting skill effects (data/skills.ts): what a skill leaves behind after its hits. */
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
      /** A limb or what a hand holds. The fight page draws each one. */
      /**
       * Which limb strikes: 'side' = the left or right limb on the attack's side (clawed monsters), 'left' / 'right'
       * = always that hand (a weapon hand), 'mouth' = from the head (tongue, fangs), 'tail' = the tail.
       */
      /**
       * Feel numbers a fight is created with (values in data/tuning.ts; the tune panel changes them). They are
       * copied into FightState.tuning, so replay = seed + tuning + commands. Defaults reproduce the data files.
       */
      // ---- state ----
      /** A zone's effect on a fight (data/floors.ts ZONES). Every key optional; missing = no change. */
      /**
       * The fighter's own numbers for one fight, resolved by createFight from the character (stats, race) and the
       * floor (zone debuffs). Every default is "no change": 1 for scales, 0 for bonuses.
       */
      // ---- events ----
      /** One recorded step, for replays: what step() was called with. */
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ui-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './hit.ts', './whats-new.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Color, Node, Layers, UITransform, input, Input, Graphics, HorizontalTextAlignment, DESIGN_W, DESIGN_H, makeLabel, hitIndex, WhatsNew;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      input = module.input;
      Input = module.Input;
      Graphics = module.Graphics;
      HorizontalTextAlignment = module.HorizontalTextAlignment;
    }, function (module) {
      DESIGN_W = module.DESIGN_W;
      DESIGN_H = module.DESIGN_H;
      makeLabel = module.makeLabel;
    }, function (module) {
      hitIndex = module.hitIndex;
    }, function (module) {
      WhatsNew = module.WhatsNew;
    }],
    execute: function () {
      cclegacy._RF.push({}, "98a31jLE1xKxqoQAmVjiy+4", "ui-page", undefined);
      var rgba = exports('rgba', function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      });
      var UI = exports('UI', {
        text: rgba(235, 235, 240),
        dim: rgba(140, 140, 155),
        faint: rgba(80, 80, 95),
        gold: rgba(255, 215, 70),
        red: rgba(255, 90, 80),
        green: rgba(90, 200, 110),
        cyan: rgba(90, 220, 255),
        panel: rgba(30, 28, 42),
        button: rgba(50, 50, 66),
        buttonOn: rgba(80, 70, 40),
        halfW: DESIGN_W / 2,
        halfH: DESIGN_H / 2
      });
      var UiPage = exports('UiPage', /*#__PURE__*/function () {
        function UiPage() {
          this.root = void 0;
          /** Rebuilt by refresh(): everything the page draws except the What's new row. */
          this.content = void 0;
          this.g = void 0;
          this.news = void 0;
          this.buttons = [];
          this.fingers = {};
          this.dirty = true;
        }
        var _proto = UiPage.prototype;
        /** Extra drawing each refresh (bars, boxes, portrait) after the buttons; optional. */
        _proto.drawExtra = function drawExtra(_g) {};
        _proto.enter = function enter(root) {
          this.root = root;
          this.content = new Node('content');
          this.content.layer = Layers.Enum.UI_2D;
          this.content.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
          root.addChild(this.content);
          this.news = new WhatsNew(root, UI.halfW, UI.halfH);
          input.on(Input.EventType.TOUCH_START, this.onDown, this);
          input.on(Input.EventType.TOUCH_END, this.onUp, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.onCancel, this);
          this.refresh();
        };
        _proto.exit = function exit() {
          input.off(Input.EventType.TOUCH_START, this.onDown, this);
          input.off(Input.EventType.TOUCH_END, this.onUp, this);
          input.off(Input.EventType.TOUCH_CANCEL, this.onCancel, this);
        };
        _proto.update = function update(_dt) {
          if (this.dirty) this.redraw();
        }

        /** Rebuilds the page from its state (call after any change). */;
        _proto.refresh = function refresh() {
          this.content.removeAllChildren();
          this.buttons = [];
          this.fingers = {};
          var gn = new Node('graphics');
          gn.layer = Layers.Enum.UI_2D;
          gn.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
          this.content.addChild(gn);
          this.g = gn.addComponent(Graphics);
          this.build();
          this.dirty = true;
        };
        _proto.label = function label(text, size, x, y, color) {
          if (color === void 0) {
            color = UI.text;
          }
          return makeLabel(this.content, text, size, x, y, color);
        }

        /** A label whose text starts at x (left-aligned) instead of being centred on it. */;
        _proto.leftLabel = function leftLabel(text, size, x, y, color) {
          if (color === void 0) {
            color = UI.text;
          }
          var l = this.label(text, size, x, y, color);
          l.horizontalAlign = HorizontalTextAlignment.LEFT;
          l.node.getComponent(UITransform).setAnchorPoint(0, 0.5);
          return l;
        };
        _proto.button = function button(x, y, w, h, text, action, opts) {
          if (opts === void 0) {
            opts = {};
          }
          var enabled = opts.enabled !== false;
          var label = this.label(text, opts.size || (h >= 80 ? 34 : 26), x, y, enabled ? UI.text : UI.faint);
          var b = {
            x: x,
            y: y,
            w: w,
            h: h,
            label: label,
            action: action,
            enabled: enabled,
            primary: !!opts.primary,
            selected: !!opts.selected
          };
          this.buttons.push(b);
          return b;
        };
        _proto.redraw = function redraw() {
          this.dirty = false;
          var g = this.g;
          g.clear();
          g.fillColor = rgba(18, 16, 26);
          g.rect(-UI.halfW, -UI.halfH, DESIGN_W, DESIGN_H);
          g.fill();
          for (var _iterator = _createForOfIteratorHelperLoose(this.buttons), _step; !(_step = _iterator()).done;) {
            var b = _step.value;
            g.fillColor = b.selected ? UI.buttonOn : UI.button;
            g.strokeColor = !b.enabled ? UI.faint : b.primary || b.selected ? UI.gold : rgba(150, 150, 170);
            g.lineWidth = b.primary || b.selected ? 5 : 3;
            g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14);
            g.fill();
            g.stroke();
          }
          this.drawExtra(g);
          // Labels are made before the graphics redraw; keep the graphics node at the back.
          this.g.node.setSiblingIndex(0);
        }

        /** Marks the drawing for a redraw on the next frame (state drawn by drawExtra changed). */;
        _proto.redrawSoon = function redrawSoon() {
          this.dirty = true;
        }

        // ---------------- touches ----------------
        ;

        _proto.pos = function pos(e) {
          var p = e.getUILocation();
          return {
            x: p.x - UI.halfW,
            y: p.y - UI.halfH
          };
        };
        _proto.onDown = function onDown(e) {
          var p = this.pos(e);
          var id = e.getID() || 0;
          if (this.news.isOpen) {
            this.news.down(id, p.x, p.y);
            return;
          }
          if (this.news.buttonAt(p.x, p.y)) {
            this.news.open();
            return;
          }
          this.fingers[id] = hitIndex(this.buttons, p.x, p.y);
        };
        _proto.onUp = function onUp(e) {
          var p = this.pos(e);
          var id = e.getID() || 0;
          if (this.news.isOpen) {
            this.news.up(id, p.x, p.y);
            return;
          }
          var was = this.fingers[id];
          delete this.fingers[id];
          if (was === undefined || was < 0) return;
          var now = hitIndex(this.buttons, p.x, p.y);
          var b = this.buttons[now];
          if (now === was && b && b.enabled) b.action();
        };
        _proto.onCancel = function onCancel(e) {
          delete this.fingers[e.getID() || 0];
        };
        return UiPage;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/upright-cover.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './config.ts', './frame.ts'], function (exports) {
  var _createClass, cclegacy, Node, Layers, UITransform, Graphics, Color, makeLabel, FIGHT_UPRIGHT, isSidewaysPhone;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Color = module.Color;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      FIGHT_UPRIGHT = module.FIGHT_UPRIGHT;
    }, function (module) {
      isSidewaysPhone = module.isSidewaysPhone;
    }],
    execute: function () {
      cclegacy._RF.push({}, "bde8fR7hlZIGowqCWuq5/OL", "upright-cover", undefined);
      var UprightCover = exports('UprightCover', /*#__PURE__*/function () {
        function UprightCover() {
          this.node = void 0;
        }
        var _proto = UprightCover.prototype;
        /** Build after every other node of the page, so it covers them all. */
        _proto.build = function build(parent, halfW, halfH) {
          this.node = new Node('upright-cover');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(halfW * 2, halfH * 2);
          parent.addChild(this.node);
          var g = this.node.addComponent(Graphics);
          g.fillColor = new Color(10, 10, 16, 255);
          g.rect(-halfW, -halfH, halfW * 2, halfH * 2);
          g.fill();
          // A phone outline with an arrow turning it upright.
          g.strokeColor = new Color(255, 215, 70);
          g.lineWidth = 8;
          g.roundRect(-70, 60, 140, 240, 18);
          g.stroke();
          g.circle(0, 85, 8);
          g.stroke();
          makeLabel(this.node, FIGHT_UPRIGHT.text, FIGHT_UPRIGHT.font, 0, -60, new Color(235, 235, 240));
          this.node.active = false;
        }

        /** Shows or hides the cover for the window's current size; true while it shows. */;
        _proto.update = function update() {
          var w = globalThis.innerWidth,
            h = globalThis.innerHeight;
          var on = isSidewaysPhone(typeof w === 'number' ? w : 0, typeof h === 'number' ? h : 0);
          if (this.node && this.node.active !== on) {
            this.node.active = on;
            if (on) this.node.setSiblingIndex(this.node.parent ? this.node.parent.children.length - 1 : 0);
          }
          return on;
        };
        _proto.destroy = function destroy() {
          if (this.node && this.node.isValid) this.node.destroy();
        };
        _createClass(UprightCover, [{
          key: "isShown",
          get: function get() {
            return !!this.node && this.node.active;
          }
        }]);
        return UprightCover;
      }());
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