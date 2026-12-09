System.register("chunks:///_virtual/audio-settings.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './i18n.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, t;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      exports({
        allSoundFiles: allSoundFiles,
        finalVolume: finalVolume,
        jitterRate: jitterRate,
        loadAudioSettings: loadAudioSettings,
        pickFile: pickFile,
        saveAudioSettings: saveAudioSettings,
        snapVolume: snapVolume,
        soundLabel: soundLabel,
        volumeAtFraction: volumeAtFraction
      });
      cclegacy._RF.push({}, "060c9MgoJ5LF4l5B3Vsw1QB", "audio-settings", undefined);

      /** Every sound the game can play. A name, not a file: one sound may have several files (variants). */

      var SOUNDS = exports('SOUNDS', {
        slash: {
          files: ['slash_1', 'slash_2'],
          gain: 0.55
        },
        stab: {
          files: ['stab'],
          gain: 0.9
        },
        hitFlesh: {
          files: ['hit_flesh_1', 'hit_flesh_2'],
          gain: 0.9
        },
        hitGuard: {
          files: ['hit_guard'],
          gain: 0.75
        },
        block: {
          files: ['block_1', 'block_2'],
          gain: 0.85
        },
        counter: {
          files: ['parry'],
          gain: 1
        },
        guardBreak: {
          files: ['guard_break'],
          gain: 0.9
        },
        dodge: {
          files: ['dodge'],
          gain: 0.6
        },
        playerHurt: {
          files: ['player_hurt'],
          gain: 0.7
        },
        windup: {
          files: ['windup'],
          gain: 0.35
        },
        windupUnblockable: {
          files: ['windup_unblockable'],
          gain: 0.7
        },
        windupCounterOnly: {
          files: ['windup_parry_only'],
          gain: 0.6
        },
        monsterStagger: {
          files: ['monster_stagger'],
          gain: 0.75
        },
        bossRoar: {
          files: ['boss_roar'],
          gain: 0.9
        },
        skill: {
          files: ['skill'],
          gain: 0.9
        },
        win: {
          files: ['win'],
          gain: 0.8
        },
        lose: {
          files: ['lose'],
          gain: 0.8
        },
        tap: {
          files: ['tap'],
          gain: 0.6
        },
        levelUp: {
          files: ['level_up'],
          gain: 0.7
        }
      });

      /** The folder inside assets/resources that holds the files (resources.load path prefix). */
      var AUDIO_FOLDER = exports('AUDIO_FOLDER', 'audio/');
      var AUDIO_RULES = exports('AUDIO_RULES', {
        /** At most this many sounds at once; a new one stops the oldest (browser) or is skipped (elsewhere). */
        maxVoices: 6,
        /** The same sound again within this many real ms is skipped (a skill that hits eight sides in one frame). */
        sameSoundGapMs: 35,
        /** Playback speed range for the slight pitch change per play (1 = as recorded). */
        rateMin: 0.94,
        rateMax: 1.06,
        /** The volume slider's step. */
        volumeStep: 0.05
      });
      var AUDIO_DEFAULTS = exports('AUDIO_DEFAULTS', {
        volume: 0.8,
        muted: false
      });

      /** The device storage key (JSON of the settings). */
      var AUDIO_STORAGE_KEY = exports('AUDIO_STORAGE_KEY', 'karaya.audio.v1');
      /** A volume on the slider's step, inside 0..1 (anything not a number = the default). */
      function snapVolume(v) {
        if (typeof v !== 'number' || !isFinite(v)) return AUDIO_DEFAULTS.volume;
        var s = AUDIO_RULES.volumeStep;
        return Math.max(0, Math.min(1, Number((Math.round(v / s) * s).toFixed(4))));
      }

      /** Volume at a fraction 0..1 of a slider track. */
      function volumeAtFraction(frac) {
        return snapVolume(Math.max(0, Math.min(1, frac)));
      }

      /** "Sound: on · 80%" / "Sound: off". */
      function soundLabel(s) {
        return s.muted ? t('sound.off') : t('sound.on', {
          pct: Math.round(s.volume * 100)
        });
      }

      /** Saved settings on top of the defaults; broken JSON, wrong types and out-of-range values are ignored. */
      function loadAudioSettings(storage) {
        var out = _extends({}, AUDIO_DEFAULTS);
        var raw = storage.get(AUDIO_STORAGE_KEY);
        if (!raw) return out;
        var saved;
        try {
          saved = JSON.parse(raw);
        } catch (_unused) {
          return out;
        }
        if (!saved || typeof saved !== 'object') return out;
        if (typeof saved.volume === 'number' && isFinite(saved.volume)) out.volume = snapVolume(saved.volume);
        if (typeof saved.muted === 'boolean') out.muted = saved.muted;
        return out;
      }
      function saveAudioSettings(storage, s) {
        storage.set(AUDIO_STORAGE_KEY, JSON.stringify({
          volume: snapVolume(s.volume),
          muted: !!s.muted
        }));
      }

      /** The loudness a play really gets (0 = nothing is played). */
      function finalVolume(s, name, cueVolume) {
        if (s.muted) return 0;
        var v = s.volume * SOUNDS[name].gain * cueVolume;
        return Math.max(0, Math.min(1, v));
      }

      /** One of the sound's files; rand() in [0, 1). */
      function pickFile(name, rand) {
        var files = SOUNDS[name].files;
        return files[Math.min(files.length - 1, Math.floor(rand() * files.length))];
      }

      /** A slightly different playback speed per play, so repeats do not grate; rand() in [0, 1). */
      function jitterRate(rand, base) {
        if (base === void 0) {
          base = 1;
        }
        return base * (AUDIO_RULES.rateMin + rand() * (AUDIO_RULES.rateMax - AUDIO_RULES.rateMin));
      }

      /** Every file of every sound (for preloading and the build check). */
      function allSoundFiles() {
        var out = [];
        for (var _i = 0, _arr = Object.keys(SOUNDS); _i < _arr.length; _i++) {
          var k = _arr[_i];
          for (var _iterator = _createForOfIteratorHelperLoose(SOUNDS[k].files), _step; !(_step = _iterator()).done;) {
            var f = _step.value;
            if (out.indexOf(f) < 0) out.push(f);
          }
        }
        return out;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/audio.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './storage.ts', './audio-settings.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, director, Node, AudioSource, resources, AudioClip, storage, snapVolume, saveAudioSettings, allSoundFiles, jitterRate, pickFile, finalVolume, AUDIO_RULES, loadAudioSettings, AUDIO_FOLDER;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      director = module.director;
      Node = module.Node;
      AudioSource = module.AudioSource;
      resources = module.resources;
      AudioClip = module.AudioClip;
    }, function (module) {
      storage = module;
    }, function (module) {
      snapVolume = module.snapVolume;
      saveAudioSettings = module.saveAudioSettings;
      allSoundFiles = module.allSoundFiles;
      jitterRate = module.jitterRate;
      pickFile = module.pickFile;
      finalVolume = module.finalVolume;
      AUDIO_RULES = module.AUDIO_RULES;
      loadAudioSettings = module.loadAudioSettings;
      AUDIO_FOLDER = module.AUDIO_FOLDER;
    }],
    execute: function () {
      exports({
        audioSettings: audioSettings,
        playSound: playSound,
        preloadSounds: preloadSounds,
        setMuted: setMuted,
        setVolume: setVolume,
        toggleMuted: toggleMuted
      });
      cclegacy._RF.push({}, "093da1pTrtHrotXS2GrxjUn", "audio", undefined);

      /** What happened to each play request, for the debug counter (window.karayaAudio) and the browser check. */

      var LOG_MAX = 400;
      var clips = {};
      var buffers = {};
      var bytes = {};
      var settings = null;
      var loadStarted = false;
      var unlocked = false;
      var ctx = null;
      var master = null;
      var cocosSource = null;
      var voices = [];
      var lastPlayAt = {};
      var debug = {
        log: [],
        counts: {}
      };
      function nowMs() {
        var p = globalThis.performance;
        return p && typeof p.now === 'function' ? p.now() : Date.now();
      }
      function isWeChat() {
        return typeof wx !== 'undefined' && !!wx && typeof wx.getSystemInfoSync === 'function';
      }
      function webAudioClass() {
        if (isWeChat()) return null;
        var g = globalThis;
        if (typeof g.fetch !== 'function') return null;
        return g.AudioContext || g.webkitAudioContext || null;
      }
      var backend = webAudioClass() ? 'webaudio' : 'cocos';
      function current() {
        if (!settings) settings = loadAudioSettings(storage);
        return settings;
      }
      function audioSettings() {
        return _extends({}, current());
      }
      function setVolume(v) {
        var s = current();
        s.volume = snapVolume(v);
        saveAudioSettings(storage, s);
      }
      function setMuted(muted) {
        var s = current();
        s.muted = muted;
        saveAudioSettings(storage, s);
        if (muted) stopAll();
      }
      function toggleMuted() {
        setMuted(!current().muted);
        return current().muted;
      }

      /** Starts loading every clip (once); safe to call often. Also arms the unlock on the first touch. */
      function preloadSounds() {
        armUnlock();
        if (loadStarted) return;
        loadStarted = true;
        var _loop = function _loop() {
          var file = _step.value;
          try {
            resources.load(AUDIO_FOLDER + file, AudioClip, function (err, clip) {
              if (err || !clip) {
                clips[file] = null;
                return;
              }
              clips[file] = clip;
              if (backend === 'webaudio') fetchBytes(file, clip);
            });
          } catch (_unused) {
            clips[file] = null;
          }
        };
        for (var _iterator = _createForOfIteratorHelperLoose(allSoundFiles()), _step; !(_step = _iterator()).done;) {
          _loop();
        }
      }
      function fetchBytes(file, clip) {
        try {
          var url = clip.nativeUrl;
          if (!url) return;
          globalThis.fetch(url).then(function (r) {
            return r.arrayBuffer();
          }).then(function (b) {
            bytes[file] = b;
            if (ctx) decode(file);
          })["catch"](function () {/* stays undecoded: played through Cocos instead */});
        } catch (_unused2) {
          // stays undecoded
        }
      }
      function decode(file) {
        var b = bytes[file];
        if (!b || buffers[file] || !ctx) return;
        delete bytes[file];
        try {
          var done = function done(buf) {
            buffers[file] = buf;
          };
          var p = ctx.decodeAudioData(b, done, function () {/* bad file: not played */});
          if (p && typeof p["catch"] === 'function') p["catch"](function () {/* handled above */});
        } catch (_unused3) {
          // not played
        }
      }

      /** The first touch, click or key: browsers allow sound from then on. */
      function unlock() {
        if (unlocked && (!ctx || ctx.state === 'running')) return;
        unlocked = true;
        if (backend !== 'webaudio') return;
        try {
          if (!ctx) {
            var C = webAudioClass();
            ctx = new C();
            master = ctx.createGain();
            master.connect(ctx.destination);
            for (var _i = 0, _Object$keys = Object.keys(bytes); _i < _Object$keys.length; _i++) {
              var f = _Object$keys[_i];
              decode(f);
            }
          }
          if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume()["catch"](function () {/* next touch tries again */});
        } catch (_unused4) {
          ctx = null;
        }
      }
      var armed = false;
      function armUnlock() {
        if (armed) return;
        armed = true;
        if (isWeChat()) {
          unlocked = true;
          return;
        } // WeChat's audio needs no touch first
        var g = globalThis;
        if (!g.addEventListener) {
          unlocked = true;
          return;
        }
        for (var _i2 = 0, _arr = ['touchstart', 'touchend', 'pointerdown', 'mousedown', 'keydown']; _i2 < _arr.length; _i2++) {
          var ev = _arr[_i2];
          try {
            g.addEventListener(ev, unlock, {
              capture: true,
              passive: true
            });
          } catch (_unused5) {/* old browser */}
        }
      }
      function record(r) {
        debug.log.push(r);
        if (debug.log.length > LOG_MAX) debug.log.splice(0, debug.log.length - LOG_MAX);
        debug.counts[r.result] = (debug.counts[r.result] || 0) + 1;
      }

      /** Plays a sound now. Never throws; a sound that cannot play is skipped and counted. */
      function playSound(name, opts) {
        if (opts === void 0) {
          opts = {};
        }
        var file = '';
        var rate = jitterRate(Math.random, opts.rate || 1);
        var rec = function rec(result, volume) {
          if (volume === void 0) {
            volume = 0;
          }
          return record({
            name: name,
            file: file,
            result: result,
            volume: Math.round(volume * 1000) / 1000,
            rate: Math.round(rate * 1000) / 1000,
            backend: backend
          });
        };
        try {
          preloadSounds();
          file = pickFile(name, Math.random);
          var volume = finalVolume(current(), name, opts.volume === undefined ? 1 : opts.volume);
          if (volume <= 0) {
            rec('muted');
            return;
          }
          if (!unlocked) {
            rec('locked', volume);
            return;
          }
          var t = nowMs();
          if (lastPlayAt[name] !== undefined && t - lastPlayAt[name] < AUDIO_RULES.sameSoundGapMs) {
            rec('same', volume);
            return;
          }
          var clip = clips[file];
          if (clip === null) {
            rec('missing', volume);
            return;
          }
          if (clip === undefined) {
            rec('loading', volume);
            return;
          }
          lastPlayAt[name] = t;
          dropEnded(t);
          if (backend === 'webaudio' && ctx && buffers[file]) playWeb(buffers[file], volume, rate, t);else if (!playCocos(clip, volume, t)) {
            rec('full', volume);
            return;
          }
          rec('played', volume);
        } catch (_unused6) {
          rec('error');
        }
      }
      function dropEnded(t) {
        for (var i = voices.length - 1; i >= 0; i--) if (voices[i].endsAt <= t) voices.splice(i, 1);
      }
      function playWeb(buffer, volume, rate, t) {
        if (ctx.state === 'suspended' && typeof ctx.resume === 'function') ctx.resume()["catch"](function () {/* ignore */});
        if (voices.length >= AUDIO_RULES.maxVoices) {
          var oldest = voices.shift();
          if (oldest) oldest.stop();
        }
        var src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        var gain = ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(master);
        src.start(0);
        voices.push({
          stop: function stop() {
            try {
              src.stop();
            } catch (_unused7) {/* already over */}
          },
          endsAt: t + buffer.duration / rate * 1000
        });
      }

      /** Cocos's one-shot (no pitch). False when the voice cap is full (one-shots cannot be stopped early). */
      function playCocos(clip, volume, t) {
        if (voices.length >= AUDIO_RULES.maxVoices) return false;
        var source = cocosAudioSource();
        if (!source) return false;
        source.playOneShot(clip, volume);
        var dur = typeof clip.getDuration === 'function' ? clip.getDuration() : 1;
        voices.push({
          stop: function stop() {/* runs out by itself */},
          endsAt: t + Math.max(0.05, dur || 1) * 1000
        });
        return true;
      }
      function cocosAudioSource() {
        if (cocosSource && cocosSource.isValid) return cocosSource;
        var scene = director.getScene();
        if (!scene) return null;
        var node = new Node('karaya-audio');
        scene.addChild(node);
        director.addPersistRootNode(node);
        cocosSource = node.addComponent(AudioSource);
        cocosSource.volume = 1;
        return cocosSource;
      }
      function stopAll() {
        for (var _iterator2 = _createForOfIteratorHelperLoose(voices), _step2; !(_step2 = _iterator2()).done;) {
          var v = _step2.value;
          v.stop();
        }
        voices.length = 0;
      }

      // Debug handle for the browser build: what was asked and what played. Never read by game code.
      globalThis.karayaAudio = {
        get log() {
          return debug.log;
        },
        get counts() {
          return debug.counts;
        },
        get backend() {
          return backend;
        },
        get unlocked() {
          return unlocked;
        },
        get contextState() {
          return ctx ? ctx.state : 'none';
        },
        get loaded() {
          return Object.keys(clips).filter(function (k) {
            return clips[k];
          }).length;
        },
        get decoded() {
          return Object.keys(buffers).length;
        },
        clear: function clear() {
          debug.log.length = 0;
          for (var _i3 = 0, _Object$keys2 = Object.keys(debug.counts); _i3 < _Object$keys2.length; _i3++) {
            var k = _Object$keys2[_i3];
            delete debug.counts[k];
          }
        }
      };
      cclegacy._RF.pop();
    }
  };
});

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
          countered: 0,
          dodged: 0,
          guardBroken: 0,
          cancelled: 0,
          damage: 0
        };
      }
      function addFight(a, events) {
        var stagger = null;
        var counterHit = false;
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
              if (e.dodgeMiss === 'wrongSide') a.wrongSide++;else if (e.dodgeMiss === 'undodgeable') a.undodgeable++;
              break;
            case 'blocked':
              line(e.dir).blocked++;
              line(e.dir).damage += e.damage;
              a.damageTaken += e.damage;
              break;
            case 'countered':
              line(e.dir).countered++;
              counterHit = true;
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
              if (e.perfect) a.perfectDodges++;
              break;
            case 'staggerStart':
              // A stun during a counter stagger keeps counting as the stagger that is running.
              if (!stagger) stagger = e.reason;
              break;
            case 'staggerEnd':
              stagger = null;
              break;
            case 'strike':
              {
                // The counter's own slash (right after 'countered') is counted as 'counter'.
                var src = counterHit ? 'counter' : e.skillId ? 'skill:' + e.skillId : e.attack;
                counterHit = false;
                a.bySource[src] = (a.bySource[src] || 0) + e.damage;
                a.strikes++;
                if (e.blocked) a.covered++;
                if (stagger === 'counter') a.inCounter += e.damage;else if (stagger === 'skill') a.inStun += e.damage;else if (stagger === 'dodge') a.inDodge += e.damage;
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
              inCounter: 0,
              inStun: 0,
              inDodge: 0,
              perfectDodges: 0,
              wrongSide: 0,
              undodgeable: 0,
              strikes: 0,
              covered: 0,
              refused: 0,
              feints: 0,
              stages: 0,
              mistakes: {
                wrongDir: 0,
                ignoredTell: 0,
                wrongTarget: 0,
                misreadKind: 0,
                misreadDodge: 0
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
              a.mistakes.misreadDodge += r.mistakes.misreadDodge;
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
                countered: sum('countered'),
                dodged: sum('dodged'),
                guardBroken: sum('guardBroken'),
                cancelled: sum('cancelled')
              },
              feintsPerFight: a.feints / n,
              stageChangesPerFight: a.stages / n,
              attacksByDir: lines,
              damageBySource: a.bySource,
              damageInCounterStagger: a.inCounter,
              damageInSkillStun: a.inStun,
              damageInDodgeOpening: a.inDodge,
              dodgesPerFight: {
                perfect: a.perfectDodges / n,
                wrongSide: a.wrongSide / n,
                undodgeable: a.undodgeable / n
              },
              coveredStrikeShare: a.strikes ? a.covered / a.strikes : 0,
              refusedPerFight: a.refused / n,
              mistakesPerFight: {
                wrongDir: a.mistakes.wrongDir / n,
                ignoredTell: a.mistakes.ignoredTell / n,
                wrongTarget: a.mistakes.wrongTarget / n,
                misreadKind: a.mistakes.misreadKind / n,
                misreadDodge: a.mistakes.misreadDodge / n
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
            out.push('- monster attacks per fight: ' + pf.attacks.toFixed(1) + ' (hit ' + pf.hit.toFixed(1) + ', blocked ' + pf.blocked.toFixed(1) + ', countered ' + pf.countered.toFixed(1) + ', dodged ' + pf.dodged.toFixed(1) + ', guard broken ' + pf.guardBroken.toFixed(1) + ', cancelled ' + pf.cancelled.toFixed(1) + '); feints ' + c.feintsPerFight.toFixed(1) + (c.stageChangesPerFight ? ', stage changes ' + c.stageChangesPerFight.toFixed(2) : ''));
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
            out.push('- player damage during counter staggers ' + pct(c.damageInCounterStagger / totalDmg) + ', during skill stuns ' + pct(c.damageInSkillStun / totalDmg) + ', after perfect dodges ' + pct(c.damageInDodgeOpening / totalDmg) + '; strikes into a covered side ' + pct(c.coveredStrikeShare));
            var dg = c.dodgesPerFight;
            out.push('- dodges per fight: perfect ' + dg.perfect.toFixed(2) + ', wrong side (hit) ' + dg.wrongSide.toFixed(2) + ', into an attack no dodge beats (hit) ' + dg.undodgeable.toFixed(2));
            var mk = c.mistakesPerFight;
            out.push('- bot per fight: refused commands ' + c.refusedPerFight.toFixed(1) + ', wrong-side defenses ' + mk.wrongDir.toFixed(1) + ', ignored tells ' + mk.ignoredTell.toFixed(1) + ', wrong targets ' + mk.wrongTarget.toFixed(1) + ', misread special tells ' + mk.misreadKind.toFixed(1) + ', misread dodge tags ' + mk.misreadDodge.toFixed(1));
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

System.register("chunks:///_virtual/blacksmith-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './gear2.ts', './gear.ts', './town.ts', './gear-view.ts', './blacksmith-text.ts'], function (exports) {
  var _extends, cclegacy, GEAR, allPieces, upgradeCost, findPiece, pieceStats, statText, upgradePiece, pageOf, pieceShort, numberChanges, pieceView, BLACKSMITH_TEXT;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      GEAR = module.GEAR;
    }, function (module) {
      allPieces = module.allPieces;
      upgradeCost = module.upgradeCost;
      findPiece = module.findPiece;
      pieceStats = module.pieceStats;
      statText = module.statText;
    }, function (module) {
      upgradePiece = module.upgradePiece;
    }, function (module) {
      pageOf = module.pageOf;
      pieceShort = module.pieceShort;
      numberChanges = module.numberChanges;
      pieceView = module.pieceView;
    }, function (module) {
      BLACKSMITH_TEXT = module.BLACKSMITH_TEXT;
    }],
    execute: function () {
      exports({
        blacksmithList: blacksmithList,
        blacksmithPiece: blacksmithPiece,
        pressUpgrade: pressUpgrade
      });
      cclegacy._RF.push({}, "e6e90L4cqlCpaAhhrA0+lIm", "blacksmith-model", undefined); // The blacksmith without the engine: every piece (worn first, then the bag; BLACKSMITH_PER_PAGE a page) with the
      var BLACKSMITH_PER_PAGE = exports('BLACKSMITH_PER_PAGE', 8);
      function costText(c) {
        return c ? BLACKSMITH_TEXT.cost(c.gold, c.ore) : BLACKSMITH_TEXT.max;
      }
      function affordable(ch, c) {
        return !!c && ch.gold >= c.gold && ch.inventory.ore >= c.ore;
      }
      function blacksmithList(c, page) {
        var all = allPieces(c.inventory);
        var pg = pageOf(all, page, BLACKSMITH_PER_PAGE);
        return {
          title: BLACKSMITH_TEXT.title,
          sub: BLACKSMITH_TEXT.sub(c.gold, c.inventory.ore),
          intro: BLACKSMITH_TEXT.intro,
          empty: all.length ? '' : BLACKSMITH_TEXT.empty,
          rows: pg.items.map(function (p) {
            var cost = upgradeCost(p);
            var worn = findPiece(c.inventory, p.id).where !== 'bag';
            return {
              id: p.id,
              text: BLACKSMITH_TEXT.row(pieceShort(p) + (worn ? BLACKSMITH_TEXT.worn : ''), costText(cost)),
              rarity: p.rarity,
              affordable: affordable(c, cost)
            };
          }),
          page: pg.page,
          pages: pg.pages,
          pageLine: BLACKSMITH_TEXT.page(pg.page + 1, pg.pages)
        };
      }
      function blacksmithPiece(c, id) {
        var f = findPiece(c.inventory, id);
        if (!f) return null;
        var cost = upgradeCost(f.piece);
        var up = _extends({}, f.piece, {
          upgrade: Math.min(GEAR.maxUpgrade, f.piece.upgrade + 1)
        });
        var worn = f.where !== 'bag';
        var changes = [];
        if (cost && worn) {
          var _extends2;
          var after = _extends({}, c, {
            inventory: _extends({}, c.inventory, {
              equipped: _extends({}, c.inventory.equipped, (_extends2 = {}, _extends2[f.where] = up, _extends2))
            })
          });
          changes = numberChanges(c, after);
        }
        var lines = function lines(p) {
          return pieceStats(p).map(function (l) {
            return statText(l.stat, l.value);
          });
        };
        return {
          piece: pieceView(f.piece),
          nowTitle: BLACKSMITH_TEXT.now,
          now: lines(f.piece),
          afterTitle: cost ? BLACKSMITH_TEXT.after(up.upgrade) : '',
          after: cost ? lines(up) : [],
          costLine: cost ? BLACKSMITH_TEXT.costLine(costText(cost)) : BLACKSMITH_TEXT.topped,
          haveLine: BLACKSMITH_TEXT.have(c.gold, c.inventory.ore),
          changesTitle: worn ? BLACKSMITH_TEXT.changesTitle : BLACKSMITH_TEXT.bagPieceNote,
          changes: changes,
          button: {
            label: !cost ? BLACKSMITH_TEXT.topped : c.gold < cost.gold ? BLACKSMITH_TEXT["short"]('gold') : c.inventory.ore < cost.ore ? BLACKSMITH_TEXT["short"]('ore') : BLACKSMITH_TEXT.upgrade(up.upgrade),
            enabled: affordable(c, cost)
          }
        };
      }
      function pressUpgrade(c, id) {
        return upgradePiece(c, id);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/blacksmith-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './rarity-color.ts', './ui-page.ts', './blacksmith-model.ts', './blacksmith-text.ts', './i18n.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, wrapText, rarityColor, UI, UiPage, pressUpgrade, blacksmithPiece, blacksmithList, BLACKSMITH_TEXT, t;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      rarityColor = module.rarityColor;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      pressUpgrade = module.pressUpgrade;
      blacksmithPiece = module.blacksmithPiece;
      blacksmithList = module.blacksmithList;
    }, function (module) {
      BLACKSMITH_TEXT = module.BLACKSMITH_TEXT;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "c58c5vnQMhLK4bQe8IIHSp2", "blacksmith-page", undefined); // The blacksmith: every piece with the price of its next +1 (paged); tap one to see its numbers now and after,
      var BlacksmithPage = exports('BlacksmithPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(BlacksmithPage, _UiPage);
        function BlacksmithPage(c, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.page = 0;
          _this.selected = null;
          _this.c = c;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handles for browser checks. */
        var _proto = BlacksmithPage.prototype;
        _proto.select = function select(id) {
          this.selected = id;
          this.refresh();
        };
        _proto.upgrade = function upgrade() {
          if (this.selected === null) return false;
          var r = pressUpgrade(this.c, this.selected);
          if (!r.ok) return false;
          this.c = r.value;
          this.notice = this.on.changed(this.c) ? '' : t('common.saveFailed');
          this.refresh();
          return true;
        };
        _proto.build = function build() {
          if (this.selected !== null && blacksmithPiece(this.c, this.selected)) this.buildPiece(this.selected);else {
            this.selected = null;
            this.buildList();
          }
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -530, UI.red);
        };
        _proto.buildList = function buildList() {
          var _this2 = this;
          var v = blacksmithList(this.c, this.page);
          this.page = v.page;
          this.label(v.title, 44, 0, 600, UI.gold);
          this.label(v.sub, 24, 0, 556, UI.gold);
          this.block(wrapText(v.intro, 54), 20, 530, UI.dim, 0);
          if (v.empty) this.label(wrapText(v.empty, 50), 22, 0, 300, UI.dim);
          v.rows.forEach(function (r, i) {
            var b = _this2.button(0, 420 - i * 62, 700, 56, r.text, function () {
              return _this2.select(r.id);
            }, {
              size: 20
            });
            b.label.color = rarityColor(r.rarity);
          });
          if (v.pages > 1) {
            this.button(-220, -150, 110, 60, '<', function () {
              _this2.page -= 1;
              _this2.refresh();
            }, {
              enabled: v.page > 0
            });
            this.label(v.pageLine, 22, 0, -150, UI.text);
            this.button(220, -150, 110, 60, '>', function () {
              _this2.page += 1;
              _this2.refresh();
            }, {
              enabled: v.page < v.pages - 1
            });
          }
          this.button(0, -430, 360, 80, BLACKSMITH_TEXT.back, function () {
            return _this2.on.back();
          }, {
            primary: true,
            size: 26
          });
        };
        _proto.buildPiece = function buildPiece(id) {
          var _this3 = this;
          var v = blacksmithPiece(this.c, id);
          this.label(v.piece.name, 38, 0, 596, rarityColor(v.piece.rarity));
          this.label(v.piece.rarityLine, 22, 0, 552, UI.dim);
          // Now (left) and after (right), one stat a row.
          this.leftLabel(v.nowTitle, 22, -340, 506, UI.dim);
          if (v.afterTitle) this.leftLabel(v.afterTitle, 22, 20, 506, UI.dim);
          v.now.forEach(function (l, i) {
            return _this3.leftLabel(l, 20, -340, 472 - i * 30, UI.text);
          });
          v.after.forEach(function (l, i) {
            return _this3.leftLabel(l, 20, 20, 472 - i * 30, UI.green);
          });
          var y = 472 - Math.max(v.now.length, 1) * 30 - 14;
          y = this.block(v.costLine, 26, y, UI.gold, 6);
          y = this.block(v.haveLine, 22, y, UI.dim, 18);
          y = this.block(wrapText(v.changesTitle, 50), 22, y, UI.dim, 8);
          for (var _iterator = _createForOfIteratorHelperLoose(v.changes), _step; !(_step = _iterator()).done;) {
            var l = _step.value;
            y = this.block(wrapText(l, 50), 22, y, UI.cyan, 4);
          }
          this.button(0, -240, 480, 96, v.button.label, function () {
            return _this3.upgrade();
          }, {
            primary: true,
            enabled: v.button.enabled
          });
          this.button(0, -360, 300, 80, BLACKSMITH_TEXT.backToList, function () {
            return _this3.select(null);
          }, {
            size: 26
          });
        };
        _createClass(BlacksmithPage, [{
          key: "character",
          get: function get() {
            return this.c;
          }
        }, {
          key: "view",
          get: function get() {
            return this.selected === null ? blacksmithList(this.c, this.page) : blacksmithPiece(this.c, this.selected);
          }
        }]);
        return BlacksmithPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/blacksmith-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "eb2c8j4+cpD95NwPH287DX6", "blacksmith-text", undefined);
      var BLACKSMITH_TEXT = exports('BLACKSMITH_TEXT', {
        get title() {
          return t('blacksmith.title');
        },
        sub: function sub(gold, ore) {
          return t('blacksmith.sub', {
            gold: gold,
            ore: ore
          });
        },
        get intro() {
          return t('blacksmith.intro');
        },
        get empty() {
          return t('blacksmith.empty');
        },
        row: function row(piece, cost) {
          return t('blacksmith.row', {
            piece: piece,
            cost: cost
          });
        },
        cost: function cost(gold, ore) {
          return t('blacksmith.cost', {
            gold: gold,
            ore: ore
          });
        },
        get max() {
          return t('blacksmith.max');
        },
        get worn() {
          return t('blacksmith.worn');
        },
        page: function page(n, of) {
          return t('common.page', {
            n: n,
            of: of
          });
        },
        get back() {
          return t('common.backToTown');
        },
        get backToList() {
          return t('common.back');
        },
        get now() {
          return t('blacksmith.now');
        },
        after: function after(n) {
          return t('blacksmith.after', {
            n: n
          });
        },
        costLine: function costLine(cost) {
          return t('blacksmith.costLine', {
            cost: cost
          });
        },
        have: function have(gold, ore) {
          return t('blacksmith.have', {
            gold: gold,
            ore: ore
          });
        },
        get changesTitle() {
          return t('inventory.changesTitle');
        },
        get bagPieceNote() {
          return t('blacksmith.bagPieceNote');
        },
        upgrade: function upgrade(n) {
          return t('blacksmith.upgrade', {
            n: n
          });
        },
        get topped() {
          return t('blacksmith.topped');
        },
        /** The button when gold or ore is short. */
        "short": function short(what) {
          return t(what === 'gold' ? 'blacksmith.shortGold' : 'blacksmith.shortOre');
        },
        done: function done(name) {
          return t('blacksmith.done', {
            name: name
          });
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/boot.ts", ['cc', './upright-cover.ts'], function (exports) {
  var cclegacy, Color, Node, Layers, UITransform, Label, director, Director, profiler, view, ResolutionPolicy, Camera, Canvas, game, uprightCover;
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
    }, function (module) {
      uprightCover = module.uprightCover;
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
        // The Canvas sits at the centre of the visible area, as in an editor-made scene. The web EditBox (the name box
        // on the creation page) places its text field by assuming this; at (0, 0) the field landed off screen and the
        // browser scrolled the page to it, so the next tap hit the wrong spot (agent, 2026-12-08).
        canvasNode.setPosition(DESIGN_W / 2, DESIGN_H / 2, 0);
        director.getScene().addChild(canvasNode);
        var r = new Node('root');
        r.layer = Layers.Enum.UI_2D;
        r.addComponent(UITransform).setContentSize(DESIGN_W, DESIGN_H);
        canvasNode.addChild(r);
        // "Turn your phone upright": above every page.
        uprightCover.build(canvasNode, DESIGN_W / 2, DESIGN_H / 2);
        return r;
      }

      // Debug handle for automated checks (browser and the WeChat simulator): the page on screen. Never read by game code.
      globalThis.karayaPage = function () {
        return current;
      };
      var started = false;
      function startGame(first) {
        director.on(Director.EVENT_AFTER_SCENE_LAUNCH, function () {
          if (started) return;
          started = true;
          // The debug build's FPS box covered the player's bars. The profiler engine module is switched off for
          // the WeChat size limit (settings/v2/packages/engine.json), so `profiler` may not exist at all.
          if (profiler) profiler.hideStats();
          root = buildCanvas();
          showPage(first());
          director.on(Director.EVENT_BEFORE_UPDATE, function () {
            uprightCover.update();
            if (current) current.update(game.deltaTime);
          });
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/bots.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './monster.ts', './bots2.ts', './combat.ts', './skills.ts', './rng.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, chainOpen, chainStrikesLeft, createFight, nextTimerMs, step, skillUsable, currentStage, attackHoldMs, attackById, fightPerfectMs, botProfile, BOT_HUMAN, COMBAT, SKILLS, seedRng, nextRandom;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      chainOpen = module.chainOpen;
      chainStrikesLeft = module.chainStrikesLeft;
      createFight = module.createFight;
      nextTimerMs = module.nextTimerMs;
      step = module.step;
      skillUsable = module.skillUsable;
    }, function (module) {
      currentStage = module.currentStage;
      attackHoldMs = module.attackHoldMs;
      attackById = module.attackById;
      fightPerfectMs = module.fightPerfectMs;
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
          log: [],
          mistakes: {
            wrongDir: 0,
            ignoredTell: 0,
            wrongTarget: 0,
            misreadKind: 0,
            misreadDodge: 0,
            fellForFeint: 0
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
                  attackId: e.attackId,
                  dir: e.dir,
                  kind: e.kind,
                  dodge: e.dodge,
                  startedAtMs: e.atMs,
                  strikeAtMs: e.strikeAtMs,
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
                  b.belief.tell.dodge = e.dodge;
                  b.belief.tell.feintAtMs = e.atMs;
                }
                // A dodge not yet made follows the new side's dodge tag, read as well as before.
                if (b.plan && b.plan.action === 'dodge' && !b.plan.done) {
                  b.plan.dir = e.dir;
                  b.plan.feintAtMs = e.atMs;
                  if (b.plan.readsDodge && e.dodge === 'none') {
                    b.plan.action = 'block';
                    b.plan.actAtMs = p.seenAtMs;
                  } else if (b.plan.readsDodge) b.plan.dodgeSide = sideFor(b, e.dodge);
                  if (b.plan.actAtMs < p.seenAtMs) b.plan.actAtMs = p.seenAtMs;
                }
                if (b.plan && b.plan.action === 'counter' && b.plan.done) {
                  // It swung at the fake side: that slash was a plain one and its strike gap runs. Block the new side.
                  b.mistakes.fellForFeint++;
                  b.plan.action = 'block';
                }
                if (b.plan && (b.plan.action === 'block' || b.plan.action === 'counter')) {
                  var waited = b.plan.action === 'block' && b.plan.waitsFeint;
                  b.plan.dir = e.dir;
                  b.plan.feintAtMs = e.atMs;
                  b.plan.done = false;
                  b.plan.actAtMs = p.seenAtMs;
                  // A counter aimed at the perfect window aims at the new pose's window.
                  if (b.plan.action === 'counter' && b.plan.aimPerfect) {
                    var at = Math.round(e.atMs + b.plan.holdMs - b.plan.perfectMs / 2 + normal(b, 0, b.profile.timing.sdMs * b.speed));
                    if (at > b.plan.actAtMs) b.plan.actAtMs = at;
                  }
                  // A bot that held back for a feint now counters the real side (if it still can, checked when acting).
                  if (waited) b.plan.action = 'counter';
                }
                break;
              case 'windupCancelled':
                b.belief.tell = null;
                b.plan = null;
                break;
              case 'counterMiss':
                // The slash did not counter (the screen says so): block the attack's side with what time is left.
                if (b.plan && b.plan.action === 'counter' && e.reason !== 'late') {
                  b.plan.action = 'block';
                  b.plan.dir = e.attackDir;
                  b.plan.done = false;
                  b.plan.actAtMs = p.seenAtMs;
                }
                break;
              case 'monsterHit':
              case 'blocked':
              case 'countered':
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
            dodgeReadyAtMs: p.dodgeReadyAtMs,
            dodgeCost: p.mods.staminaCostScale === 1 ? f.tuning.dodgeStaminaCost : Math.round(f.tuning.dodgeStaminaCost * p.mods.staminaCostScale),
            busyUntilMs: p.busyUntilMs,
            chainOpen: chainOpen(f),
            chainLeft: chainStrikesLeft(f),
            stunUntilMs: p.stunUntilMs,
            offBalanceUntilMs: p.offBalanceUntilMs,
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

      /** The dodge side for a dodge tag the bot read right: that side, or either for 'both' ('none' never comes here). */
      function sideFor(b, d) {
        if (d === 'left' || d === 'right') return d;
        return chance(b, 0.5) ? 'left' : 'right';
      }

      /** True if a counter could still work now as far as the bot can feel: stamina for a slash, no strike of its own
       * since this pose began (one try per attack), and a free sword if the rules hold a counter back in the gap. */
      function canCounter(b, v, t) {
        if (v.player.stamina < COMBAT.staminaCost.slash) return false;
        for (var i = b.log.length - 1; i >= 0; i--) {
          var r = b.log[i];
          if (r.atMs < t.startedAtMs + COMBAT.counter.graceMs) break;
          if (r.command.kind === 'slash' || r.command.kind === 'stab') return false;
        }
        if (!COMBAT.counter.duringStrikeGap && v.player.busyUntilMs >= t.strikeAtMs - BOT_HUMAN.minGestureGapMs * b.speed) return false;
        return true;
      }

      /** True if this attack (its pose, known from fighting the monster) may be a feint. */
      function mayFeint(f, attackId) {
        var st = currentStage(f);
        if (!st.attacks.some(function (x) {
          return x.id === attackId;
        })) return false;
        var fc = attackById(st, attackId).feintChance;
        return !!fc && fc > 0;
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
          feintAtMs: t.feintAtMs,
          dodgeSide: 'left',
          readsDodge: true,
          waitsFeint: false,
          aimPerfect: false,
          holdMs: 0,
          perfectMs: 0
        };
        if (chance(b, prof.mistakes.ignoreTell)) {
          b.mistakes.ignoredTell++;
          return plan;
        }
        var w = prof.defense;
        var total = w.counter + w.block + w.dodge;
        var r = nextRandom(b) * total;
        var action = 'block';
        if ((r -= w.counter) < 0) action = 'counter';else if ((r -= w.block) < 0) action = 'block';else action = 'dodge';
        // A special tell (its own colour on screen): a bot that reads it answers a way that works: white = counter,
        // purple = counter or dodge (a block does nothing).
        if (t.kind !== 'normal') {
          if (chance(b, prof.reads.tellKind)) {
            if (t.kind === 'counterOnly') action = 'counter';else if (action === 'block') action = chance(b, w.counter / Math.max(1e-9, w.counter + w.dodge)) ? 'counter' : 'dodge';
          } else b.mistakes.misreadKind++;
        }
        // A dodge reads the tag on the tell (which side, or no dodge at all) with the profile's accuracy; misread,
        // it goes to a random side. Read as "no dodge" (a sweep), the bot blocks instead (counters a white one).
        if (action === 'dodge') {
          plan.readsDodge = chance(b, prof.reads.dodgeSide);
          if (!plan.readsDodge) {
            b.mistakes.misreadDodge++;
            plan.dodgeSide = chance(b, 0.5) ? 'left' : 'right';
          } else if (t.dodge === 'none') action = t.kind === 'counterOnly' ? 'counter' : 'block';else plan.dodgeSide = sideFor(b, t.dodge);
        }
        if (action === 'dodge' && v.player.stamina < v.player.dodgeCost) action = 'block';
        // A counter needs a slash's stamina, its one try unused, and (when the rules hold it back) a free sword
        // before the hold ends: else block (all felt on screen).
        if (action === 'counter' && !canCounter(b, v, t)) action = 'block';
        // A pose that may be a feint: a bot that knows it holds back (blocks) and counters only once it switches.
        if (action === 'counter' && t.feintAtMs === null && mayFeint(f, t.attackId) && chance(b, prof.reads.feint)) {
          action = 'block';
          plan.waitsFeint = true;
        }
        if (action !== 'dodge' && action !== 'counter' && v.player.stamina <= 0) return plan; // cannot block: takes the hit
        plan.action = action;
        if (action !== 'dodge' && chance(b, prof.mistakes.wrongDir)) {
          b.mistakes.wrongDir++;
          plan.dir = neighbour(b, t.dir);
        }
        var sd = prof.timing.sdMs * b.speed;
        // Counter: aimed at the middle of the perfect window (the last part of the pose, as learned) with the profile's
        // timing error, or swung as soon as the tell is seen (a normal counter) plus a hesitation.
        if (action === 'counter') {
          var st = currentStage(f);
          if (st.attacks.some(function (x) {
            return x.id === t.attackId;
          })) {
            plan.holdMs = attackHoldMs(f, attackById(st, t.attackId));
            plan.perfectMs = fightPerfectMs(f, plan.holdMs);
          }
          plan.aimPerfect = plan.perfectMs > 0 && chance(b, prof.reads.perfect);
          var poseStart = t.feintAtMs !== null ? t.feintAtMs : t.startedAtMs;
          plan.actAtMs = plan.aimPerfect ? Math.round(poseStart + plan.holdMs - plan.perfectMs / 2 + normal(b, 0, sd)) : Math.round(v.timeMs + Math.abs(normal(b, 0, sd)));
        } else if (action === 'dodge') plan.actAtMs = Math.round(t.hitAtMs - prof.timing.dodgeAimBeforeHitMs + normal(b, 0, sd));
        if (plan.actAtMs < v.timeMs) plan.actAtMs = v.timeMs;
        // Still in the last dodge's recovery when it would dodge: block instead (the button is still filling).
        if (action === 'dodge' && plan.actAtMs < v.player.dodgeReadyAtMs) {
          plan.action = 'block';
          plan.actAtMs = v.timeMs;
        }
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

      /** Maybe starts a skill: only skills the fighter knows and can use now, picked by the profile's weights. 'save' = it
       * wants one it cannot pay for yet (stamina above its reserve) and the profile saves up for skills: no plain chain now. */
      function chooseSkill(b, v, f) {
        var prof = b.profile;
        var p = prof.skills.useWhenStaggered;
        var use = v.monster.staggered ? p : prof.skills.useInNeutral;
        if (!chance(b, use)) return null;
        var budget = v.player.stamina - prof.attack.staminaReserve;
        var options = [];
        var weights = [];
        var total = 0;
        var _short = false;
        for (var _iterator2 = _createForOfIteratorHelperLoose(SKILLS), _step2; !(_step2 = _iterator2()).done;) {
          var s = _step2.value;
          var w = prof.skills.weights[s.id] || 0;
          if (!(w > 0) || !skillUsable(f, s)) continue;
          if (prof.skills.checksGuard && !sensible(s, v, f)) continue;
          if (comboCost(s) > budget) {
            _short = true;
            continue;
          }
          options.push(s);
          weights.push(w);
          total += w;
        }
        if (options.length === 0) return _short && prof.skills.savesStamina ? 'save' : null;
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
        // A skill's inputs are one chain's strikes: when the chain broke off (too slow, or spent), the combo is gone.
        if (b.combo.length > 0 && !v.player.chainOpen) b.combo = [];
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
        // A skill starts a fresh chain (a chain already begun is finished with plain strikes).
        var s = v.player.chainOpen ? null : chooseSkill(b, v, f);
        if (s === 'save') return wait(now + BOT_HUMAN.recheckMs);
        if (s) {
          b.combo = s.combo.slice(1);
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
        if (now < v.player.offBalanceUntilMs) return wait(v.player.offBalanceUntilMs);
        var plan = b.plan;
        var defending = !!(plan && plan.action !== 'ignore' && v.monster.tell);
        if (plan && defending) {
          if (!plan.done) {
            if (now >= plan.actAtMs) {
              plan.done = true;
              var action = plan.action;
              // A counter that can no longer be made (try used, out of stamina, sword busy): block instead.
              if (action === 'counter' && !canCounter(b, v, v.monster.tell)) action = plan.action = 'block';
              var command = action === 'dodge' ? {
                kind: 'dodge',
                side: plan.dodgeSide
              } : action === 'counter' ? {
                kind: 'slash',
                dir: plan.dir
              } : {
                kind: 'blockStart',
                dir: plan.dir
              };
              if (action !== 'counter') b.combo = [];
              var followsFeintAtMs = plan.feintAtMs !== null && plan.dir === v.monster.tell.dir ? plan.feintAtMs : null;
              return {
                command: command,
                why: 'defend',
                answersTellAtMs: plan.tellStartedAtMs,
                followsFeintAtMs: followsFeintAtMs,
                wakeAtMs: now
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
            block: 0.45,
            counter: 0.4,
            dodge: 0.15
          },
          timing: {
            dodgeAimBeforeHitMs: 175,
            sdMs: 130
          },
          reads: {
            tellKind: 0.6,
            dodgeSide: 0.75,
            feint: 0,
            perfect: 0.15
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
            checksGuard: false,
            savesStamina: false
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
            block: 0.3,
            counter: 0.6,
            dodge: 0.1
          },
          timing: {
            dodgeAimBeforeHitMs: 175,
            sdMs: 80
          },
          reads: {
            tellKind: 0.85,
            dodgeSide: 0.9,
            feint: 0.1,
            perfect: 0.5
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
            checksGuard: false,
            savesStamina: false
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
            counter: 0.85,
            block: 0.1,
            dodge: 0.05
          },
          // Goes for the perfect dodge (inside the last 120 ms) and its opening.
          timing: {
            dodgeAimBeforeHitMs: 60,
            sdMs: 45
          },
          reads: {
            tellKind: 0.97,
            dodgeSide: 0.98,
            feint: 0.2,
            perfect: 0.9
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
            checksGuard: true,
            savesStamina: true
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
            counter: 0,
            dodge: 0
          }
        }),
        'expert-dodgeOnly': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-dodgeOnly',
          defense: {
            block: 0,
            counter: 0,
            dodge: 1
          }
        }),
        /** Always swings along the lit line at once, never waits for a feint: is "always counter" a win button? */
        'expert-counterOnly': _extends({}, BOT_PROFILES.expert, {
          id: 'expert-counterOnly',
          defense: {
            block: 0,
            counter: 1,
            dodge: 0
          },
          reads: _extends({}, BOT_PROFILES.expert.reads, {
            feint: 0
          })
        }),
        'beginner-counterOnly': _extends({}, BOT_PROFILES.beginner, {
          id: 'beginner-counterOnly',
          defense: {
            block: 0,
            counter: 1,
            dodge: 0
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
            counter: 0,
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
      // plain player words (no code names), in English (`text`) and Chinese (`zh`). See games/karaya/docs/components/whatsnew/USE.md.
      var CHANGES = exports('CHANGES', [{
        build: 19,
        date: '2026-12-09 00:58',
        text: 'Strike in chains: three quick strikes, then a short rest (0.7 s). Pips on your sword show the strikes left. A skill is one chain of three swipes. Counters still work while you rest.',
        zh: '连击：可以快速连砍三下，然后歇一下（0.7 秒）。剑上的小灯显示还能砍几下。技能就是一组三连击。歇着的时候照样可以反击。'
      }, {
        build: 18,
        date: '2026-12-09 00:58',
        text: 'Karaya speaks Chinese: every page, the fight lines, the tutorial, monsters, skills and gear. It starts in Chinese on a Chinese phone; switch with the 中文 / English buttons on the home page.',
        zh: 'Karaya 有中文了：所有页面、战斗提示、新手教程、怪物、技能和装备都是中文。中文手机上默认中文；在首页用“中文 / English”按钮切换。'
      }, {
        build: 17,
        date: '2026-12-09 00:58',
        text: 'The character page has three tabs (Stats, Perks, Skills); long skill lists get pages, so nothing runs off the screen. In the tutorial, the lesson text and arrows no longer cover Tune, Pause or What\'s new.',
        zh: '角色页分成三个标签（属性、天赋、技能）；技能多了会分页，不会再超出屏幕。教程里，课的说明和箭头不再挡住“调节”“暂停”和“更新内容”。'
      }, {
        build: 16,
        date: '2026-12-08 23:56',
        text: 'Abyss fights use the normal rules: Tune sliders under "Practice only" work in Practice and the tutorial. Your sword dims after a strike and flashes when ready. Brighter lines; controls help on a "?" button.',
        zh: '深渊战斗用正常规则：调节面板“仅练习”下的滑块只在练习和教程里有效。出刀后剑会变暗，准备好时闪光。方向线更亮；操作提示在“?”按钮里。'
      }, {
        build: 15,
        date: '2026-12-08 22:51',
        text: 'Counter: while the red line lights up, swipe along it. Just as it turns gold = PERFECT: it is stunned. Parry is gone. Slower monsters (floor 1: one attack every 2.5 s); the game starts at 1x again.',
        zh: '反击：红线亮起时顺着它划。刚变金色时划 = 完美反击：怪物被晕住。招架取消了。怪物变慢（第 1 层每 2.5 秒一招）；游戏默认回到 1 倍速。'
      }, {
        build: 14,
        date: '2026-12-08 22:51',
        text: 'Karaya is a town now: enter the Abyss from a checkpoint, 3 to 5 duels a floor, HP carries over. Leave at a checkpoint to keep your loot; die and lose half. Gear drops; blacksmith, merchant, inventory.',
        zh: 'Karaya 现在是一座城镇：从存档点进入深渊，每层 3 到 5 场，生命会带到下一场。在存档点离开就保留战利品；死了丢一半。会掉装备；有铁匠、商人、背包。'
      }, {
        build: 13,
        date: '2026-12-08 22:03',
        text: 'New view from behind you: the monster stands on the cave floor at eye level, bigger. Its claws and weapons fly at you; your slashes fly at it. Dodging steps you across the screen.',
        zh: '新视角在你身后：怪物站在洞穴地面上，和你平视，也更大。它的爪子和武器朝你飞来，你的斩击朝它飞去。闪避时你会横跨屏幕。'
      }, {
        build: 12,
        date: '2026-12-08 22:03',
        text: 'Dodge buttons in the bottom corners. Dodge away from the strike: from the right, dodge left. Wide sweeps cannot be dodged. Dodge just as it strikes for a perfect dodge and a counter. Training teaches it.',
        zh: '闪避按钮在下面两个角。往远离攻击的方向闪：攻击从右边来就往左闪。大横扫闪不开。在出手那一刻闪是完美闪避，可以接反击。训练里会教。'
      }, {
        build: 11,
        date: '2026-12-08 21:24',
        text: 'New players get a short training duel (also How to play on the home page). Pause in fights: Resume or Give up. The first tap after typing your name works. Tips after 3 losses on a floor.',
        zh: '新玩家有一段简短的训练（首页“怎么玩”也能看）。战斗可以暂停：继续或放弃。输入名字后的第一次点击有效了。同一层输 3 次会有提示。'
      }, {
        build: 10,
        date: '2026-12-08 21:24',
        text: 'Sound: swings, hits, blocks, parries, dodges, the guard breaking, a warning sound before purple and white attacks, the boss roar, win and lose. Sound on/off and volume on the home page and in Tune.',
        zh: '声音：挥砍、命中、格挡、招架、闪避、破防，紫色和白色攻击前有提示音，首领吼叫，胜负音乐。首页和调节面板里可以开关声音、调音量。'
      }, {
        build: 9,
        date: '2026-12-08 21:24',
        text: 'Hits feel heavier: hit pause, shake, sparks, the monster reels. Blocks clang, parries flash in slow motion, dodges slide far. Bleed, Iron Wall and stripped guards show. Tune: Screen shake, Hit pause.',
        zh: '打击更有分量：命中停顿、震动、火花、怪物被打退。格挡“锵”一声，招架有慢动作闪光，闪避滑得更远。流血、铁壁、被拿掉的防守都会显示。调节：屏幕震动、打击停顿。'
      }, {
        build: 8,
        date: '2026-12-08 20:45',
        text: 'All ten skills work in fights now: Shield Breaker opens the guard, Whirlwind hits all sides, Bleeding Edge bleeds, Iron Wall blocks all for 3 s, and more. Every learned skill can be upgraded.',
        zh: '十个技能现在都能在战斗里用：盾破破开防守，旋风斩打全部方向，流血之刃让怪物流血，铁壁 3 秒全挡，还有更多。学会的技能都能升级。'
      }, {
        build: 7,
        date: '2026-12-08 20:45',
        text: 'A real start: make your character (5 races), climb the Abyss floor by floor, earn EXP and gold, level up, spend points, learn skills. Lose and retry the floor with your EXP. Your game is saved.',
        zh: '正式开局：创建角色（5 个种族），一层层下潜深渊，赚经验和金币，升级，加点，学技能。输了带着经验重打这一层。游戏会自动存档。'
      }, {
        build: 6,
        date: '2026-12-08 20:45',
        text: 'Thin lines with arrows replace the circles; the attack line flashes red. Monsters swing claws, wings or weapons from the attack side. You are at the bottom with a sword that swings, blocks and flinches.',
        zh: '带箭头的细线代替了圆点；攻击线闪红。怪物从攻击的那边挥动爪子、翅膀或武器。你在屏幕下方，剑会挥砍、格挡，被打时会抖动。'
      }, {
        build: 5,
        date: '2026-12-08 20:05',
        text: 'Ten monsters, one per floor, the tenth a two-stage boss: pick any after a fight. Monsters hold a pose, then strike. Purple attacks must be dodged, white ones parried; blocks cost health and can break; feints.',
        zh: '十只怪物，每层一只，第十只是两阶段首领：打完一场可以任选。怪物先摆姿势再出手。紫色攻击要闪，白色要招架；格挡会掉血也会被打破；有假动作。'
      }, {
        build: 4,
        date: '2026-12-08 19:40',
        text: "The build number and this What's new list are at the bottom of the fight screen. Copy in the Tune panel now works in WeChat too, and the Tune panel fully hides the fight behind it.",
        zh: '版本号和这份更新内容在战斗画面底部。调节面板里的“复制”在微信里也能用了，调节面板会完全盖住后面的战斗。'
      }, {
        build: 3,
        date: '2026-12-08 19:31',
        text: 'New Tune button at the top left: ten sliders change how the fight feels (speed, wind-up time, parry window, damage and more). Your changes stay on this phone; Copy puts the list on the clipboard.',
        zh: '左上角新增“调节”按钮：十个滑块改变战斗手感（速度、蓄力时间、招架窗口、伤害等）。改动保存在这台手机上；“复制”把清单放到剪贴板。'
      }, {
        build: 2,
        date: '2026-12-08 15:44',
        text: 'Speed buttons at the top right: play at 0.25x, 0.5x or 1x. Fights start at 0.5x. The small debug box that covered your bars is gone.',
        zh: '右上角有速度按钮：0.25 倍、0.5 倍或 1 倍速。战斗默认 0.5 倍速。挡住血条的调试小框去掉了。'
      }, {
        build: 1,
        date: '2026-12-08 15:30',
        text: 'First playable duel: swipe to slash, tap the monster to stab, hold on a side to block (just before the hit to parry), flick at a screen edge to dodge. After each fight, fight again or pick one of three monsters.',
        zh: '第一个可以玩的对决：滑动挥砍，点怪物刺击，按住一边格挡（命中前一刻按下就是招架），在屏幕边缘快速一划闪避。每场结束可以再打一场，或从三只怪物里选一只。'
      }]);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/character.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat2.ts', './character2.ts', './combat.ts', './skills.ts', './tuning.ts', './gear.ts', './run-state.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, playerChainPauseMs, CHARACTER, GENDERS, RACES, PERK_COST_PER_RANK, STAT_IDS, SKILL_UNLOCKS, PERKS, COMBAT, SKILLS, DEFAULT_TUNING, copyInventory, emptyInventory, gearFightBonuses, gearTotals, copyRun;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      playerChainPauseMs = module.playerChainPauseMs;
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
    }, function (module) {
      copyInventory = module.copyInventory;
      emptyInventory = module.emptyInventory;
      gearFightBonuses = module.gearFightBonuses;
      gearTotals = module.gearTotals;
    }, function (module) {
      copyRun = module.copyRun;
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
          skills: _extends({}, c.skills),
          inventory: copyInventory(c.inventory),
          run: c.run ? copyRun(c.run) : null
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
          gold: 0,
          inventory: emptyInventory(),
          run: null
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
       * monster to act against yet; chainPauseMs is for display). */
      /** Turns a character (stats, race, perks, skills and worn gear) into the inputs of createFight; pass with
       * `{ seed, monsterId, ...toFightOptions(c) }`. */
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
        var gear = gearFightBonuses(gearTotals(c.inventory.equipped), race.armorScale);
        return {
          skillRanks: skillRanks,
          perkRanks: perkRanks,
          chainPauseMs: playerChainPauseMs(DEFAULT_TUNING, perkRanks),
          maxHp: Math.round((COMBAT.player.maxHp + above('vit') * per.vitMaxHp + gear.maxHpAdd) * race.maxHpScale),
          maxStamina: COMBAT.player.maxStamina + above('end') * per.endMaxStamina + gear.maxStaminaAdd,
          slashDamageScale: 1 + above('str') * per.strSlashDamage + gear.slashAdd,
          stabDamageScale: 1 + above('agi') * per.agiStabDamage + gear.stabAdd,
          skillDamageScale: 1 + above('int') * per.intSkillDamage + gear.skillAdd,
          critChanceBonus: above('agi') * per.agiCritChance + gear.critAdd,
          staminaRegenScale: race.staminaRegenScale * gear.staminaRegenScale,
          dodgeScale: race.dodgeScale * gear.dodgeScale,
          rageBelowHpShare: race.rageBelowHpShare,
          rageDamageBonus: race.rageDamageBonus,
          combatHpRegenPerSec: race.combatHpRegenPerSec,
          poisonImmune: race.poisonImmune,
          coldDamageTakenScale: race.coldDamageTakenScale,
          damageTakenScale: gear.damageTakenScale
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/character2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './skills.ts'], function (exports) {
  var _extends, cclegacy, SKILLS;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      SKILLS = module.SKILLS;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ddfb5IYDe9HiKTBuLEuvQqX", "character", undefined);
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
          xpScale: 1.1,
          goldScale: 1.1
        }),
        orc: _extends({}, PLAIN, {
          id: 'orc',
          maxHpScale: 1.15,
          rageBelowHpShare: 0.3,
          rageDamageBonus: 0.2 /* agent */,
          staminaRegenScale: 0.9
        }),
        elf: _extends({}, PLAIN, {
          id: 'elf',
          dodgeScale: 1.1,
          magicRechargeScale: 0.9 /* agent */,
          maxHpScale: 0.9
        }),
        lizardfolk: _extends({}, PLAIN, {
          id: 'lizardfolk',
          poisonImmune: true,
          combatHpRegenPerSec: 0.5 /* agent */,
          coldDamageTakenScale: 1.15 /* agent */
        }),

        dwarf: _extends({}, PLAIN, {
          id: 'dwarf',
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

      /** outline section 3.3: the level each skill unlocks at (rank 1, free), in the outline's order. The one source of
       * the skills is data/skills.ts (combo, numbers, `unlockLevel`); this list is made from it. Names, effect and
       * upgrade words are texts by id (skill.<id>.name, .effect, .upgrade; core/names.ts). */
      var SKILL_UNLOCKS = exports('SKILL_UNLOCKS', SKILLS.map(function (k) {
        return {
          id: k.id,
          level: k.unlockLevel
        };
      }));

      /**
       * Perks are bought with perk points (the same points that raise skill ranks, outline 3.3). What each perk
       * does in a fight, its max rank and its numbers live with combat: PERKS in data/combat.ts (Quick Hands,
       * Eric 2026-12-08: "he can upgrade his perks" to shorten the strike gap). Here only the price.
       */
      var PERK_COST_PER_RANK = exports('PERK_COST_PER_RANK', 1); // agent

      /** Save format version written by core/save.ts. Raise it with a migration when the Character shape changes.
       * 1: first; 2: gold (2026-12-08); 3: inventory (gear, ore, potions) and the run in progress (2026-12-08). */
      var SAVE_VERSION = exports('SAVE_VERSION', 3);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/charsheet-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './combat2.ts', './character2.ts', './combat.ts', './skills.ts', './tuning.ts', './i18n.ts', './names.ts', './gear-view.ts', './hit.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, toFightOptions, PERK_IDS, spendStat, buyPerk, upgradeSkill, playerChainPauseMs, STAT_IDS, PERK_COST_PER_RANK, CHARACTER, SKILL_UNLOCKS, PERKS, SKILLS, DEFAULT_TUNING, t, tn, language, statShort, perkName, skillName, skillCombo, skillEffect, skillUpgrade, fightNumbers, textUnits, wrapText;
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
      playerChainPauseMs = module.playerChainPauseMs;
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
    }, function (module) {
      t = module.t;
      tn = module.tn;
      language = module.language;
    }, function (module) {
      statShort = module.statShort;
      perkName = module.perkName;
      skillName = module.skillName;
      skillCombo = module.skillCombo;
      skillEffect = module.skillEffect;
      skillUpgrade = module.skillUpgrade;
    }, function (module) {
      fightNumbers = module.fightNumbers;
    }, function (module) {
      textUnits = module.textUnits;
      wrapText = module.wrapText;
    }],
    execute: function () {
      exports({
        applySheetAction: applySheetAction,
        fitDetail: fitDetail,
        sheet: sheet,
        sheetDetailFont: sheetDetailFont,
        sheetTab: sheetTab
      });
      cclegacy._RF.push({}, "4d812XoUJ9I3ItyOHfR+KRQ", "charsheet-model", undefined);
      var pct = function pct(x) {
        return Math.round(x * 1000) / 10 + '%';
      };
      function statDetail(stat) {
        var p = CHARACTER.perStat;
        switch (stat) {
          case 'str':
            return t('sheet.stat.str', {
              pct: pct(p.strSlashDamage)
            });
          case 'agi':
            return t('sheet.stat.agi', {
              pct: pct(p.agiStabDamage),
              crit: pct(p.agiCritChance)
            });
          case 'vit':
            return t('sheet.stat.vit', {
              n: p.vitMaxHp
            });
          case 'end':
            return t('sheet.stat.end', {
              n: p.endMaxStamina
            });
          case 'int':
            return t('sheet.stat.int', {
              pct: pct(p.intSkillDamage)
            });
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
            title: t('sheet.statTitle', {
              stat: statShort(stat),
              n: c.stats[stat]
            }),
            detail: statDetail(stat),
            button: '+1',
            enabled: c.statPoints > 0
          };
        });
        var perks = PERK_IDS.map(function (perk) {
          var _playerChainPauseMs, _playerChainPauseMs2;
          var def = PERKS[perk];
          var rank = c.perks[perk];
          var now = playerChainPauseMs(DEFAULT_TUNING, (_playerChainPauseMs = {}, _playerChainPauseMs[perk] = rank, _playerChainPauseMs));
          var next = playerChainPauseMs(DEFAULT_TUNING, (_playerChainPauseMs2 = {}, _playerChainPauseMs2[perk] = Math.min(def.maxRank, rank + 1), _playerChainPauseMs2));
          var max = rank >= def.maxRank;
          return {
            action: {
              kind: 'perk',
              perk: perk
            },
            title: t('sheet.perkTitle', {
              name: perkName(perk),
              rank: rank,
              max: def.maxRank
            }),
            detail: t(max ? 'sheet.perkDetailMax' : 'sheet.perkDetail', {
              now: (now / 1000).toFixed(2),
              next: (next / 1000).toFixed(2),
              cost: tn('town.perkPoints', PERK_COST_PER_RANK)
            }),
            button: t(max ? 'sheet.max' : 'sheet.buy'),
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
              title: t('sheet.skillTitle', {
                name: skillName(u.id),
                combo: skillCombo(u.id),
                rank: rank,
                max: CHARACTER.skillMaxRank
              }),
              detail: t(fight ? 'sheet.skillDetail' : 'sheet.skillDetailNotInFights', {
                effect: skillEffect(u.id),
                upgrade: skillUpgrade(u.id)
              }),
              button: max ? t('sheet.max') : fight ? t('sheet.upgrade') : '',
              enabled: fight && !max && c.perkPoints >= 1
            });
          } else {
            // Only the next locked skill is listed, so the page stays one screen.
            skills.push({
              action: null,
              title: t('sheet.skillLocked', {
                name: skillName(u.id),
                combo: skillCombo(u.id),
                level: u.level
              }),
              detail: skillEffect(u.id),
              button: '',
              enabled: false
            });
            break;
          }
        }
        var nums = fightNumbers(c);
        var num = function num(k) {
          return nums.find(function (n) {
            return n.key === k;
          }).text;
        };
        return {
          header: t('sheet.header', {
            name: c.name,
            level: c.level,
            hp: fo.maxHp,
            stamina: fo.maxStamina
          }),
          numbersLine: t('sheet.numbers', {
            slash: num('slash'),
            stab: num('stab'),
            skill: num('skill'),
            crit: num('crit'),
            taken: num('armor')
          }),
          pointsLine: t('sheet.points', {
            stat: tn('town.statPoints', c.statPoints),
            perk: tn('town.perkPoints', c.perkPoints)
          }),
          statPoints: c.statPoints,
          perkPoints: c.perkPoints,
          stats: stats,
          perks: perks,
          skills: skills
        };
      }

      // ---- sections and pages (the page ran off the screen from about level 18: 7+ skill rows) ----

      var SHEET_TABS = exports('SHEET_TABS', ['stats', 'perks', 'skills']);

      /** The sections' words, in the game's language (core/i18n.ts, keys sheet.*). */
      var SHEET_TEXT = exports('SHEET_TEXT', {
        tab: function tab(_tab) {
          return t('sheet.tab.' + _tab);
        },
        /** A tab where a point can be spent now shows how many: "Stats (3)". */
        tabWithPoints: function tabWithPoints(name, n) {
          return t('sheet.tabWithPoints', {
            name: name,
            n: n
          });
        },
        heading: function heading(tab) {
          return t('sheet.heading.' + tab);
        },
        page: function page(n, of) {
          return t('common.page', {
            n: n,
            of: of
          });
        },
        get back() {
          return t('common.back');
        }
      });

      /** Rows one section page shows at most (fits between the tabs and the page buttons at 750 x 1334, the design
       * size every phone shows in full; agent's layout). A longer section is split into equal pages. */
      var SHEET_ROWS_PER_PAGE = exports('SHEET_ROWS_PER_PAGE', 8);

      /** The page's layout in design units (750 x 1334, shown whole on every phone; y up, 0 = the middle): the tabs,
       * the rows of one section page (a row: title at y + 12, up to two detail lines down to y - 54), the page
       * buttons, the save notice and Back, all clear of each other and of the build stamp strip (y -614 to -662).
       * Checked in tests/pages.test.ts. */
      var SHEET_LAYOUT = exports('SHEET_LAYOUT', {
        tabsY: 488,
        headingY: 418,
        rowsTop: 360,
        row: 92,
        rowBottom: 54,
        pagerY: -392,
        pagerH: 64,
        noticeY: -462,
        backY: -545,
        backH: 80,
        stampTop: -614
      });
      /** One section of the sheet and one page of it. Pages are equal in size (10 skills: two pages of 5). */
      function sheetTab(s, tab, page) {
        if (page === void 0) {
          page = 0;
        }
        var rowsOf = function rowsOf(t) {
          return t === 'stats' ? s.stats : t === 'perks' ? s.perks : s.skills;
        };
        var usable = function usable(t) {
          return rowsOf(t).filter(function (r) {
            return r.enabled;
          }).length > 0;
        };
        var points = function points(t) {
          return t === 'stats' ? s.statPoints : s.perkPoints;
        };
        var tabs = SHEET_TABS.map(function (id) {
          return {
            id: id,
            label: usable(id) ? SHEET_TEXT.tabWithPoints(SHEET_TEXT.tab(id), points(id)) : SHEET_TEXT.tab(id),
            selected: id === tab
          };
        });
        var all = rowsOf(tab);
        var pages = Math.max(1, Math.ceil(all.length / SHEET_ROWS_PER_PAGE));
        var per = Math.max(1, Math.ceil(all.length / pages));
        var p = Math.max(0, Math.min(pages - 1, Math.floor(Number.isFinite(page) ? page : 0)));
        return {
          tabs: tabs,
          heading: SHEET_TEXT.heading(tab),
          rows: all.slice(p * per, p * per + per),
          page: p,
          pages: pages,
          pageLine: pages > 1 ? SHEET_TEXT.page(p + 1, pages) : ''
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

      /** Width of a row's detail line that fits beside its button (font 18, from x -350 to the button), and without a
       * button (to the right edge), in textUnits (a Chinese character counts 2). Measured at 390 wide (review 2: a long
       * skill line ran under Upgrade). Chinese is drawn at 20 (SHEET_DETAIL_FONT), so its widths are 18/20 of these. */
      var SHEET_DETAIL_CHARS = exports('SHEET_DETAIL_CHARS', {
        withButton: 54,
        withoutButton: 72
      });
      /** The detail lines' font: Chinese stays at 20 or larger (smaller Chinese is hard to read on a phone). */
      function sheetDetailFont() {
        return language() === 'zh' ? 20 : 18;
      }

      /**
       * A row's detail fitted to its width: one line when it fits, else broken after " · " (what it does / what an
       * upgrade adds), else word-wrapped. At most two lines for the rows the page draws.
       */
      function fitDetail(detail, hasButton) {
        var full = hasButton ? SHEET_DETAIL_CHARS.withButton : SHEET_DETAIL_CHARS.withoutButton;
        var max = Math.floor(full * 18 / sheetDetailFont());
        if (textUnits(detail) <= max) return [detail];
        for (var cut = detail.lastIndexOf(' · '); cut > 0; cut = detail.lastIndexOf(' · ', cut - 1)) {
          var a = detail.slice(0, cut),
            b = detail.slice(cut + 3);
          if (textUnits(a) <= max && textUnits(b) <= max) return [a, b];
          if (textUnits(a) <= max) break;
        }
        return wrapText(detail, max).split('\n');
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/charsheet-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './ui-page.ts', './charsheet-model.ts', './i18n.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, wrapText, UI, UiPage, applySheetAction, sheet, sheetTab, SHEET_TEXT, fitDetail, sheetDetailFont, SHEET_LAYOUT, t, language;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      applySheetAction = module.applySheetAction;
      sheet = module.sheet;
      sheetTab = module.sheetTab;
      SHEET_TEXT = module.SHEET_TEXT;
      fitDetail = module.fitDetail;
      sheetDetailFont = module.sheetDetailFont;
      SHEET_LAYOUT = module.SHEET_LAYOUT;
    }, function (module) {
      t = module.t;
      language = module.language;
    }],
    execute: function () {
      cclegacy._RF.push({}, "2871d20p3xG2pWSJSbOtOzD", "charsheet-page", undefined); // The character page: spend stat points on the five stats, perk points on Quick Hands and skill ranks; each
      var CharSheetPage = exports('CharSheetPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(CharSheetPage, _UiPage);
        function CharSheetPage(c, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.tab = 'stats';
          _this.page = 0;
          _this.c = c;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }
        var _proto = CharSheetPage.prototype;
        _proto.showTab = function showTab(t, page) {
          if (page === void 0) {
            page = 0;
          }
          this.tab = t;
          this.page = page;
          this.refresh();
        };
        _proto.press = function press(a) {
          var r = applySheetAction(this.c, a);
          if (!r.ok) return false;
          this.c = r.value;
          this.notice = this.on.changed(this.c) ? '' : t('common.saveFailed');
          this.refresh();
          return true;
        };
        _proto.build = function build() {
          var _this2 = this;
          var s = sheet(this.c);
          var L = SHEET_LAYOUT;
          this.label(s.header, 26, 0, 622, UI.text);
          this.label(s.numbersLine, language() === 'zh' ? 20 : 18, 0, 590, UI.dim); // Chinese stays at 20 or larger
          this.label(s.pointsLine, 26, 0, 556, UI.gold);
          var v = sheetTab(s, this.tab, this.page);
          this.page = v.page;
          v.tabs.forEach(function (t, i) {
            return _this2.button((i - 1) * 236, L.tabsY, 220, 66, t.label, function () {
              return _this2.showTab(t.id);
            }, {
              selected: t.selected,
              size: 26
            });
          });
          this.leftLabel(v.heading, 24, -350, L.headingY, UI.dim);
          var y = L.rowsTop;
          for (var _iterator = _createForOfIteratorHelperLoose(v.rows), _step; !(_step = _iterator()).done;) {
            var r = _step.value;
            this.row(r, y);
            y -= L.row;
          }
          if (v.pages > 1) {
            this.button(-220, L.pagerY, 120, 64, '<', function () {
              return _this2.showTab(_this2.tab, _this2.page - 1);
            }, {
              enabled: v.page > 0
            });
            this.label(v.pageLine, 24, 0, L.pagerY, UI.text);
            this.button(220, L.pagerY, 120, 64, '>', function () {
              return _this2.showTab(_this2.tab, _this2.page + 1);
            }, {
              enabled: v.page < v.pages - 1
            });
          }
          if (this.notice) this.label(wrapText(this.notice, 52), 22, 0, L.noticeY, UI.red);
          this.button(0, L.backY, 300, 80, SHEET_TEXT.back, function () {
            return _this2.on.back();
          }, {
            primary: true
          });
        };
        _proto.row = function row(r, y) {
          var _this3 = this;
          this.leftLabel(r.title, 26, -350, y + 12, UI.text);
          // A detail too long for one line beside the button gets two smaller lines (fitDetail; review 2).
          var lines = fitDetail(r.detail, !!r.button);
          if (lines.length === 1) this.leftLabel(lines[0], sheetDetailFont(), -350, y - 20, UI.dim);else this.leftLabel(lines.slice(0, 2).join('\n'), sheetDetailFont(), -350, y - 30, UI.dim);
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
          get: /** Debug handle for browser checks. */
          function get() {
            return this.c;
          }
        }, {
          key: "view",
          get: function get() {
            return sheetTab(sheet(this.c), this.tab, this.page);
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
        floors: 10,
        // ---- runs with gear (core/climb.ts runGearClimb) ----
        /** Fights a run-with-gear climb plays (the report's "300 fights"). */
        gearFights: 300,
        /** How much one unit of each gear stat is worth when the bot compares pieces (1 HP = 1). */
        gearWeights: {
          hp: 1,
          stamina: 0.5,
          slash: 3,
          stab: 2,
          skill: 1.5,
          crit: 3,
          armor: 5,
          regen: 0.5,
          dodge: 1.5
        },
        /** Potions the bot buys before a run (before spending on upgrades). */
        potionsWanted: 3,
        /** Drinks a potion before a duel when HP is under this share of max. */
        drinkBelowHpShare: 0.4,
        /** After this many deaths in a row from the deepest checkpoint, one run from the checkpoint before it. */
        dropBackAfterDeaths: 3,
        /** What-if option (a) only (leaving after any floor with part of the loot; not in the game): after a floor's last
         * duel the bot leaves when its HP is under this share of max after a potion, or when the next floor is the one
         * its last run died on (beforeDeathFloor), or (afterNewFloor, off by default: it made experts bank after every
         * new floor and fall 28 floors behind) when this run cleared a floor never cleared before. */
        leaveEarly: {
          belowHpShare: 0.5,
          beforeDeathFloor: true,
          afterNewFloor: false
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/climb2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './bots.ts', './character.ts', './climb.ts', './character2.ts', './floors.ts', './gear2.ts', './run2.ts', './combat.ts', './floors2.ts', './rng.ts', './gear.ts', './run.ts', './town.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, runBotFight, spendStat, statPointsSpent, buyPerk, upgradeSkill, createCharacter, toFightOptions, CLIMB, CHARACTER, ZONES, MERCHANT, SLOT_IDS, RUN, PERKS, nextFloor, floorFightOptions, applyFloorResult, seedRng, nextInt, pieceStats, upgradeCost, nextDuel, leaveRun, maxHpOf, drinkPotion, duelFightOptions, loseDuel, winDuel, giveUpRun, isCheckpointFloor, startRun, makePlan, checkpointFloors, equip, sellPiece, merchantOffers, buyPotion, buyPiece, upgradePiece;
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
      CHARACTER = module.CHARACTER;
    }, function (module) {
      ZONES = module.ZONES;
    }, function (module) {
      MERCHANT = module.MERCHANT;
      SLOT_IDS = module.SLOT_IDS;
    }, function (module) {
      RUN = module.RUN;
    }, function (module) {
      PERKS = module.PERKS;
    }, function (module) {
      nextFloor = module.nextFloor;
      floorFightOptions = module.floorFightOptions;
      applyFloorResult = module.applyFloorResult;
    }, function (module) {
      seedRng = module.seedRng;
      nextInt = module.nextInt;
    }, function (module) {
      pieceStats = module.pieceStats;
      upgradeCost = module.upgradeCost;
    }, function (module) {
      nextDuel = module.nextDuel;
      leaveRun = module.leaveRun;
      maxHpOf = module.maxHpOf;
      drinkPotion = module.drinkPotion;
      duelFightOptions = module.duelFightOptions;
      loseDuel = module.loseDuel;
      winDuel = module.winDuel;
      giveUpRun = module.giveUpRun;
      isCheckpointFloor = module.isCheckpointFloor;
      startRun = module.startRun;
      makePlan = module.makePlan;
      checkpointFloors = module.checkpointFloors;
    }, function (module) {
      equip = module.equip;
      sellPiece = module.sellPiece;
      merchantOffers = module.merchantOffers;
      buyPotion = module.buyPotion;
      buyPiece = module.buyPiece;
      upgradePiece = module.upgradePiece;
    }],
    execute: function () {
      exports({
        gearScore: gearScore,
        runClimb: runClimb,
        runGearClimb: runGearClimb,
        shopSensibly: shopSensibly,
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
          var _floor = nextFloor(c);
          var line = {
            floor: _floor,
            tries: 0,
            grindFights: 0,
            cleared: false,
            level: c.level,
            arrivalLevel: c.level
          };
          var lossesInRow = 0;
          while (true) {
            line.level = c.level;
            line.tries++;
            if (fight(_floor)) {
              line.cleared = true;
              break;
            }
            lossesInRow++;
            if (line.tries + line.grindFights >= CLIMB.stuckAfterFights) break;
            if (lossesInRow >= CLIMB.grindAfterLosses && _floor > 1) {
              fight(_floor - 1);
              line.grindFights++;
              lossesInRow = 0;
            }
          }
          floors.push(line);
          if (!line.cleared) {
            stuckAt = _floor;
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

      // ---- runs with gear: a simulated player in town and in the Abyss (outline 4.1, 5, 7) ----

      /**
       * What-if run rules for measuring designer options (design-notes/first-hours.md). None of them is in the game:
       * the climb plays them itself on top of core/run.ts. Each applies only where it says.
       */
      /** How a run ended. */
      /** A bot's worth of a piece: its lines x CLIMB.gearWeights. */
      function gearScore(p) {
        var s = 0;
        for (var _iterator2 = _createForOfIteratorHelperLoose(pieceStats(p)), _step2; !(_step2 = _iterator2()).done;) {
          var l = _step2.value;
          s += l.value * (CLIMB.gearWeights[l.stat] || 0);
        }
        return s;
      }

      /**
       * The bot in town: spend points; wear the best piece per slot; sell the rest; buy potions up to
       * CLIMB.potionsWanted; buy the merchant's piece for an empty slot; then upgrade the worn piece with the cheapest
       * next +1 while gold and ore last. Returns the new character and what it spent.
       */

      function shopSensibly(start) {
        var c = spendSensibly(start);
        var spent = {
          upgrades: 0,
          potions: 0,
          gear: 0
        };
        var sold = 0;
        // Wear the best of each slot.
        for (var _iterator3 = _createForOfIteratorHelperLoose(SLOT_IDS), _step3; !(_step3 = _iterator3()).done;) {
          var _slot = _step3.value;
          var worn = c.inventory.equipped[_slot];
          var best = null;
          for (var _iterator9 = _createForOfIteratorHelperLoose(c.inventory.bag), _step9; !(_step9 = _iterator9()).done;) {
            var _p = _step9.value;
            if (_p.slot === _slot && (!best || gearScore(_p) > gearScore(best))) best = _p;
          }
          if (best && (!worn || gearScore(best) > gearScore(worn))) {
            var _r4 = equip(c, best.id);
            if (_r4.ok) c = _r4.value;
          }
        }
        // Sell everything left in the bag.
        for (var _iterator4 = _createForOfIteratorHelperLoose(c.inventory.bag.slice()), _step4; !(_step4 = _iterator4()).done;) {
          var _p2 = _step4.value;
          var _r5 = sellPiece(c, _p2.id);
          if (_r5.ok) {
            c = _r5.value.character;
            sold += _r5.value.gold;
          }
        }
        var couldAfford = {
          upgrade: false,
          gear: false,
          potion: c.inventory.potions < CLIMB.potionsWanted && c.gold >= MERCHANT.potionPrice
        };
        for (var _iterator5 = _createForOfIteratorHelperLoose(SLOT_IDS), _step5; !(_step5 = _iterator5()).done;) {
          var _slot2 = _step5.value;
          var _p3 = c.inventory.equipped[_slot2];
          var _cost = _p3 ? upgradeCost(_p3) : null;
          if (_cost && _cost.gold <= c.gold && _cost.ore <= c.inventory.ore) couldAfford.upgrade = true;
        }
        for (var _iterator6 = _createForOfIteratorHelperLoose(merchantOffers(c)), _step6; !(_step6 = _iterator6()).done;) {
          var o = _step6.value;
          if (!c.inventory.equipped[o.piece.slot] && o.price <= c.gold) couldAfford.gear = true;
        }
        for (var i = 0; c.inventory.potions < CLIMB.potionsWanted && i < 10; i++) {
          var r = buyPotion(c);
          if (!r.ok) break;
          spent.potions += c.gold - r.value.gold;
          c = r.value;
        }
        for (var _iterator7 = _createForOfIteratorHelperLoose(merchantOffers(c)), _step7; !(_step7 = _iterator7()).done;) {
          var _o = _step7.value;
          if (c.inventory.equipped[_o.piece.slot]) continue;
          var _r6 = buyPiece(c, _o.piece.slot);
          if (!_r6.ok) continue;
          spent.gear += c.gold - _r6.value.character.gold;
          c = _r6.value.character;
          var e = equip(c, _r6.value.piece.id);
          if (e.ok) c = e.value;
        }
        var shortOfGold = false;
        var shortOfOre = false;
        for (var guard = 0; guard < 200; guard++) {
          var pick = null;
          for (var _iterator8 = _createForOfIteratorHelperLoose(SLOT_IDS), _step8; !(_step8 = _iterator8()).done;) {
            var slot = _step8.value;
            var p = c.inventory.equipped[slot];
            var cost = p ? upgradeCost(p) : null;
            if (p && cost && (!pick || cost.gold < pick.gold)) pick = _extends({
              id: p.id
            }, cost);
          }
          if (!pick) break;
          if (c.gold < pick.gold) {
            shortOfGold = true;
            break;
          }
          if (c.inventory.ore < pick.ore) {
            shortOfOre = true;
            break;
          }
          var _r3 = upgradePiece(c, pick.id);
          if (!_r3.ok) break;
          spent.upgrades += pick.gold;
          c = _r3.value;
        }
        return {
          character: c,
          spent: spent,
          sold: sold,
          shortOfGold: shortOfGold,
          shortOfOre: shortOfOre,
          couldAfford: couldAfford
        };
      }
      var inZone1 = function inZone1(floor) {
        return floor <= ZONES[0].toFloor;
      };

      /** Starts a run; with a camp (what-if b) a run may start on the floor after it: entered at floor 1, then moved. */
      function startAt(c, floor, seed) {
        if (isCheckpointFloor(floor)) {
          var _s = startRun(c, floor, seed);
          if (!_s.ok) throw new Error(_s.reason);
          return _s.value;
        }
        var s = startRun(c, 1, seed);
        if (!s.ok) throw new Error(s.reason);
        var out = s.value;
        var rng = {
          rng: seedRng(seed ^ 0x5bd1e995)
        };
        out.run = _extends({}, out.run, {
          startFloor: floor,
          floor: floor,
          duel: 0,
          plan: makePlan(floor, rng),
          rng: rng.rng
        });
        return out;
      }

      /** A fresh character plays runs with gear for a number of fights. Deterministic from the seed. */
      function runGearClimb(opts) {
        var made = createCharacter({
          name: 'Bot',
          gender: 'male',
          race: opts.race || 'human'
        });
        if (!made.ok) throw new Error(made.reason);
        var c = made.value;
        var w = opts.whatIf || {};
        var budget = opts.fights || CLIMB.gearFights;
        var rng = {
          rng: seedRng(opts.seed)
        };
        var res = {
          profile: opts.profile,
          reached: 0,
          level: 1,
          fights: 0,
          runs: 0,
          deaths: 0,
          deathsByFloor: {},
          deathsByPlace: {},
          reachedAt: [],
          gold: {
            banked: 0,
            lostOnDeath: 0,
            upgrades: 0,
            potions: 0,
            gear: 0,
            sold: 0,
            left: 0,
            inRun: 0
          },
          ore: {
            banked: 0,
            lostOnDeath: 0,
            spent: 0,
            left: 0
          },
          shortOfGold: 0,
          shortOfOre: 0,
          townVisits: 0,
          affordNoGear: 0,
          affordNothing: 0,
          piecesFound: {
            common: 0,
            rare: 0,
            epic: 0,
            legendary: 0,
            abyssal: 0
          },
          upgrades: 0,
          potionsDrunk: 0,
          worn: [],
          runLines: [],
          boss10: {
            fought: 0,
            won: 0
          },
          firstBank: {
            fights: -1,
            fightMs: -1
          },
          boss10Cleared: {
            fights: -1,
            fightMs: -1
          },
          fightMs: 0,
          character: c
        };
        var camp = w.campAfterFloor && inZone1(w.campAfterFloor) ? w.campAfterFloor : 0;
        /** Floors a run may start on: the checkpoints, and the floor after the camp once it is reached. */
        var starts = function starts(ch) {
          var cps = checkpointFloors(ch);
          if (camp && ch.highestFloorCleared >= camp) cps.push(camp + 1);
          return cps.sort(function (a, b) {
            return a - b;
          });
        };
        var deathsInRow = 0;
        /** The floor the last run died on (0 = the last run did not die). */
        var lastDeathFloor = 0;
        while (res.fights < budget) {
          // Town.
          var oreBefore = c.inventory.ore;
          var shop = shopSensibly(c);
          res.townVisits++;
          c = shop.character;
          res.ore.spent += oreBefore - c.inventory.ore;
          res.gold.upgrades += shop.spent.upgrades;
          res.gold.potions += shop.spent.potions;
          res.gold.gear += shop.spent.gear;
          res.gold.sold += shop.sold;
          if (shop.shortOfGold) res.shortOfGold++;
          if (shop.shortOfOre) res.shortOfOre++;
          if (!shop.couldAfford.upgrade && !shop.couldAfford.gear) {
            res.affordNoGear++;
            if (!shop.couldAfford.potion) res.affordNothing++;
          }
          // Into the Abyss: the deepest start, or the one before after repeated deaths.
          var cps = starts(c);
          var deepest = cps[cps.length - 1];
          var start = deathsInRow >= CLIMB.dropBackAfterDeaths && cps.length > 1 ? cps[cps.length - 2] : deepest;
          if (deathsInRow >= CLIMB.dropBackAfterDeaths) deathsInRow = 0;
          c = startAt(c, start, nextInt(rng, 1, 0x7ffffffe));
          res.runs++;
          var deepestBefore = c.highestFloorCleared;
          var line = {
            startFloor: start,
            floor: start,
            end: 'cut',
            duels: 0,
            fightMs: 0,
            firstCheckpoint: false
          };
          var end = null;
          while (c.run) {
            if (res.fights >= budget) break; // out of fights: the run's loot stays unbanked (reported apart)
            var d = nextDuel(c);
            if (!d) {
              end = leaveRun(c);
              line.end = 'banked';
              break;
            }
            if (c.run.hp < maxHpOf(c) * CLIMB.drinkBelowHpShare) {
              var p = drinkPotion(c);
              if (p.ok) {
                c = p.value;
                res.potionsDrunk++;
              }
            }
            var extra = duelFightOptions(c);
            var r = runBotFight({
              seed: d.spec.seed,
              monsterId: d.spec.monsterId,
              profile: opts.profile,
              skillRanks: extra.skillRanks,
              perkRanks: extra.perkRanks,
              tuning: opts.tuning,
              speed: opts.speed,
              extra: extra
            });
            res.fights++;
            res.fightMs += r.timeMs;
            line.duels++;
            line.fightMs += r.timeMs;
            line.floor = d.floor;
            if (res.fights % 50 === 0) res.reachedAt.push(c.highestFloorCleared);
            var boss10 = d.floor === CHARACTER.bossEvery && d.spec.kind !== 'normal';
            if (boss10) res.boss10.fought++;
            if (r.winner !== 'player') {
              res.deaths++;
              res.deathsByFloor[d.floor] = (res.deathsByFloor[d.floor] || 0) + 1;
              var _place = d.floor + ':' + (d.index + 1) + '/' + d.count;
              res.deathsByPlace[_place] = (res.deathsByPlace[_place] || 0) + 1;
              deathsInRow = start === deepest ? deathsInRow + 1 : 0;
              end = loseDuel(c, w.zone1DeathLoss !== undefined && inZone1(d.floor) ? w.zone1DeathLoss : RUN.deathLossShare);
              line.end = 'died';
              break;
            }
            if (boss10) res.boss10.won++;
            var won = winDuel(c, r.fight.player.hp);
            if (!won.ok) throw new Error(won.reason);
            c = spendSensibly(won.value.character);
            if (w.zone1HpBack !== undefined && inZone1(d.floor) && c.run) {
              // (d): replace the game's HP back with the what-if share (from the HP the duel left).
              var max = maxHpOf(c);
              var left = Math.max(1, Math.min(max, Math.floor(r.fight.player.hp)));
              c.run.hp = Math.min(max, left + Math.round(max * w.zone1HpBack));
            }
            if (boss10 && res.boss10Cleared.fights < 0) res.boss10Cleared = {
              fights: res.fights,
              fightMs: res.fightMs
            };
            if (won.value.piece) res.piecesFound[won.value.piece.rarity]++;
            if (won.value.floorCleared === CHARACTER.bossEvery) line.firstCheckpoint = true;
            // Bank at every checkpoint reached (a new one opens the next start), and at the camp.
            if (won.value.checkpoint) {
              end = leaveRun(c);
              line.end = 'banked';
              deathsInRow = 0;
              break;
            }
            var cleared = won.value.floorCleared;
            if (cleared !== null && camp && cleared === camp) {
              end = giveUpRun(c, 0);
              line.end = 'banked';
              deathsInRow = 0;
              break;
            }
            if (cleared !== null && w.leaveAfterFloorKeep !== undefined && c.run) {
              // (a): leave early after a floor when HP is low (after a potion) or this run opened a new floor.
              if (c.run.hp < maxHpOf(c) * CLIMB.leaveEarly.belowHpShare) {
                var _p4 = drinkPotion(c);
                if (_p4.ok) {
                  c = _p4.value;
                  res.potionsDrunk++;
                }
              }
              var lowHp = c.run.hp < maxHpOf(c) * CLIMB.leaveEarly.belowHpShare;
              var newFloor = CLIMB.leaveEarly.afterNewFloor && cleared > deepestBefore;
              var deathAhead = CLIMB.leaveEarly.beforeDeathFloor && lastDeathFloor === cleared + 1;
              if (lowHp || newFloor || deathAhead) {
                end = giveUpRun(c, 1 - w.leaveAfterFloorKeep);
                line.end = 'bankedEarly';
                deathsInRow = 0;
                break;
              }
            }
          }
          res.runLines.push(line);
          lastDeathFloor = line.end === 'died' ? line.floor : 0;
          if (end) {
            if (!end.ok) throw new Error(end.reason);
            c = end.value.character;
            res.gold.banked += end.value.banked.gold;
            res.gold.lostOnDeath += end.value.lost.gold;
            res.ore.banked += end.value.banked.ore;
            res.ore.lostOnDeath += end.value.lost.ore;
            if (res.firstBank.fights < 0 && (line.end === 'banked' || line.end === 'bankedEarly')) res.firstBank = {
              fights: res.fights,
              fightMs: res.fightMs
            };
          }
        }
        for (var _iterator10 = _createForOfIteratorHelperLoose(SLOT_IDS), _step10; !(_step10 = _iterator10()).done;) {
          var slot = _step10.value;
          var _p5 = c.inventory.equipped[slot];
          res.worn.push(_p5 ? _p5.rarity + ' ' + _p5.slot + ' +' + _p5.upgrade + ' (item level ' + _p5.level + ')' : '');
        }
        res.upgrades = 0;
        for (var _iterator11 = _createForOfIteratorHelperLoose(SLOT_IDS), _step11; !(_step11 = _iterator11()).done;) {
          var _slot3 = _step11.value;
          res.upgrades += c.inventory.equipped[_slot3] ? c.inventory.equipped[_slot3].upgrade : 0;
        }
        res.reached = c.highestFloorCleared;
        res.level = c.level;
        res.gold.left = c.gold;
        res.gold.inRun = c.run ? c.run.loot.gold : 0;
        res.ore.left = c.inventory.ore;
        res.character = c;
        return res;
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
        /**
         * The counter (Eric, R-20261208-2216: "players only need to attack the same direction as the monster during
         * the period when the monster's attack is being readied"). It replaced the timed parry. Every number and
         * switch here is an agent's choice (guesses.md section 十五).
         */
        counter: {
          /** Two kinds (Eric, R-20261208-2227): a normal counter (in the hold, before the perfect window) blocks the
           * attack's damage and hits the monster; a perfect counter (in the last part of the hold, the perfect window)
           * also stuns it and hits harder. */
          damageMult: 1,
          // agent: a normal counter lands as one slash (x this) on that side, through its guard, normal crit roll
          perfectDamageMult: 2,
          // agent: a perfect counter's slash x this (the "extra damage")
          staggerMs: 1500,
          // agent: a perfect counter stuns (staggers) the monster this long x its stage's staggerScale (the old parry's)
          /** true: a counter is accepted even inside the chain's gap or its pause (PLAYER_TIMING; they only hold back
           * plain strikes), and it is not a chain strike: it uses no place in the chain and does not end it. Measured: with false, a player who attacked just before the pose was locked
           * out of the whole 0.7 s hold and blocked a white attack into a guard break (bots, 2026-12-08). What keeps the
           * counter from being free is "one try per attack" (combat.ts counterable): any other strike during the wind-up,
           * also a swing at a feint's fake side, uses it up. */
          duringStrikeGap: true,
          // agent
          /** A strike in the first this-many ms of a wind-up does not use up its one try (about a human reaction: it was
           * already on its way when the pose appeared). */
          graceMs: 250,
          // agent
          /** A swing at a feint's fake side throws the player off balance this long: no strike, block or dodge (the
           * real side's hold is 0.65 to 0.7 s, so a fooled player mostly takes the hit). 0 = no penalty. */
          fooledMs: 400 // agent
        },

        blockedHitDamageFactor: 0.25,
        // agent: a blocked monster hit still chips this share of its damage
        /** Guard break: a block that runs out of stamina, or a plain block against a counter-only (white) attack. */
        guardBreak: {
          stunMs: 900,
          // agent: no attack, block or dodge for this long
          damageFactor: 1 // agent: the breaking hit lands in full
        },

        dodgeMs: 350,
        // agent: hits landing during this time miss (when the dodge went to a side that beats the attack)
        /** The dodge system (Eric, R-20261208-2120; what he was told on 12-08: dodge by direction, a reward for good
         * timing, no ducking). Every number here is an agent's guess (guesses.md section 十三). */
        dodge: {
          perfectWindowMs: 120,
          // agent: a dodge started at most this long before the hit is perfect (within the 150 ms strike)
          exposedMs: 700,
          // agent: a perfect dodge leaves the monster open (staggered) this long; a counter gives 1500
          recoveryMs: 250 // agent: after a dodge ends, no new dodge for this long (no dodge spam)
        }
        /** The outline's "three inputs in a row (within 1.5 s)" is now met by the chain (PLAYER_TIMING): a skill's three
         * inputs are the strikes of one chain, at most 2 x chainKeepMs (1.0 s) apart from first to last. */
      });

      /**
       * The monster's rhythm. Eric 2026-12-08 (R-20261208-1932): "when monster strikes, it will hold the pose for a while
       * (0.25s) and then strike (0.15s) ... lv 50 monster strike gap is 0.3s per strike. Lv 100 monster strike gap is
       * 0.1 s per strike." Eric 2026-12-08 (R-20261208-2216, after playing): "Please extend the reading time for the
       * monster's attack appropriately ... The attack interval of the monsters on the first level is still too short
       * ... Please extend it to 2.5 seconds per attack." His 0.25 s hold and 1 s level-1 gap are replaced.
       * Both tables: between two points the time shrinks by the same factor per level; past the last point it keeps
       * the last factor; levels in increasing order. Anyone can change a number here.
       */
      var MONSTER_TIMING = exports('MONSTER_TIMING', {
        /** The hold (the tell: the time to read the attack and counter it). Eric gave no number for the longer hold:
         * every point is a guess (level 1 = 0.7 s, shortening slowly). Never under holdMinMs. */
        holdAnchors: [{
          level: 1,
          ms: 700
        },
        // guess (R-20261208-2216 "extend the reading time")
        {
          level: 10,
          ms: 620
        },
        // guess
        {
          level: 25,
          ms: 520
        },
        // guess
        {
          level: 50,
          ms: 420
        },
        // guess
        {
          level: 100,
          ms: 320
        } // guess
        ],

        /** The shortest hold at any level: still readable on a phone (guess). */
        holdMinMs: 300,
        strikeMs: 150,
        // Eric 2026-12-08 (unchanged)
        /** The perfect-counter window: the last this-many ms of the hold (Eric R-20261208-2227 asked for a perfect time;
         * where it sits and how long it is are guesses). Never under perfectMinMs, never longer than the hold. */
        perfectAnchors: [{
          level: 1,
          ms: 150
        },
        // guess. Measured with the bots (2026-12-08): with 250 ms a beginner who simply swung
        // as soon as he saw the pose (about 0.45 s) landed in the window 60 % of the time, so "perfect" meant nothing.
        {
          level: 50,
          ms: 120
        },
        // guess
        {
          level: 100,
          ms: 100
        } // guess
        ],

        /** The shortest perfect window at any level: still within a phone player's reach (guess). */
        perfectMinMs: 90,
        /** Strike gap (from a hit to the next attack's pose) at these levels. Eric's "2.5 seconds per attack" at level 1
         * is read as the whole cycle, one attack every 2.5 s from the start of one to the start of the next (EricGame,
         * 2026-12-08): gap = 2500 - hold 700 - strike 150 = 1650. Levels 50 and 100 are his older gap points, kept for
         * now; 10 and 25 are guesses on the same-factor line between 1 and 50; 75 and 125 are his assistant's older
         * chart points (guesses). The cycle per level is in docs/design-notes/timing-after-2216.md. */
        gapAnchors: [{
          level: 1,
          ms: 1650
        },
        // Eric R-20261208-2216: 2.5 s per attack, hold and strike included
        {
          level: 10,
          ms: 1200
        },
        // guess: on the line from 1.65 s (Lv1) to 0.3 s (Lv50)
        {
          level: 25,
          ms: 720
        },
        // guess: same line
        {
          level: 50,
          ms: 300
        },
        // Eric 2026-12-08
        {
          level: 75,
          ms: 170
        },
        // guess: his assistant's timing chart
        {
          level: 100,
          ms: 100
        },
        // Eric 2026-12-08
        {
          level: 125,
          ms: 70
        } // guess: his assistant's timing chart
        ]
      });

      /**
       * The player's rhythm: chains of strikes. Eric 2026-12-09 (R-20261209-0026): "please make the player's attack
       * interval as three strikes and then pause(0.7s). By doing this I believe the combat will feel more smooth as
       * player can better perform skills." It replaced his 0.7 s gap after every strike (2026-12-08).
       * A chain: up to chainSize slashes or stabs, each at least chainGapMs after the one before; after the last one no
       * strike for chainPauseMs. A chain that stops early (no strike for more than chainKeepMs) starts over, with no
       * pause owed. Counters, blocks and dodges are not chain strikes. Rules in combat.ts (strikeChain).
       */
      var PLAYER_TIMING = exports('PLAYER_TIMING', {
        chainSize: 3,
        // Eric R-20261209-0026: "three strikes"
        chainPauseMs: 700,
        // Eric R-20261209-0026: "then pause(0.7s)" (level 1, before Quick Hands)
        chainGapMs: 200,
        // guess: the shortest time between two strikes of a chain ("Too fast" inside it)
        chainKeepMs: 500 // guess: a chain with no strike for longer than this starts over (no pause owed)
      });

      /** Perks that change combat. Ranks come from the character (later item); createFight takes them. */
      var PERKS = exports('PERKS', {
        /** Reading of Eric's "upgrade his perks" (2026-12-08): since his three-strike chain (R-20261209-0026) it shortens
         * the pause after a chain. Name, -50 ms per rank, 0.25 s floor and 10 ranks (1 rank per 5 levels, his
         * assistant's chart) are guesses. */
        quickHands: {
          pausePerRankMs: 50,
          minPauseMs: 250,
          maxRank: 10
        }
      });

      /**
       * Which dodge beats an attack from each side (Eric's rule as told to him on 12-08, R-20261208-2120): a swing
       * from the screen's right (E, NE, SE) is dodged to the left, from the left (W, NW, SW) to the right; an
       * overhead chop (N) and a low strike (S) to either side. An attack marked `dodge: 'sweep'` in data/monsters.ts
       * cannot be dodged at all; a counter-only attack never can. N and S as 'both' is the agent's reading of
       * "overhead chops and straight thrusts can be dodged to either side".
       */
      var DODGE = exports('DODGE', {
        byDir: {
          N: 'both',
          NE: 'left',
          E: 'left',
          SE: 'left',
          S: 'both',
          SW: 'right',
          W: 'right',
          NW: 'right'
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/combat2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './combat.ts', './skills.ts', './tuning.ts', './monster.ts', './rng.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, PLAYER_TIMING, COMBAT, PERKS, DEFAULT_SKILL_RANKS, SKILLS, resolveTuning, monsterType, startGap, checkStage, onPlayerStrike, attackById, currentStage, attackHoldMs, fightPerfectMs, restoreGuardAfterAttack, setGuard, feintSwitch, gapEnd, gapMiddle, afterAttack, naturalGuard, seedRng, nextRandom;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      PLAYER_TIMING = module.PLAYER_TIMING;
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
      attackById = module.attackById;
      currentStage = module.currentStage;
      attackHoldMs = module.attackHoldMs;
      fightPerfectMs = module.fightPerfectMs;
      restoreGuardAfterAttack = module.restoreGuardAfterAttack;
      setGuard = module.setGuard;
      feintSwitch = module.feintSwitch;
      gapEnd = module.gapEnd;
      gapMiddle = module.gapMiddle;
      afterAttack = module.afterAttack;
      naturalGuard = module.naturalGuard;
    }, function (module) {
      seedRng = module.seedRng;
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        chainOpen: chainOpen,
        chainStrikesLeft: chainStrikesLeft,
        createFight: createFight,
        nextTimerMs: nextTimerMs,
        playerChainPauseMs: playerChainPauseMs,
        replayFight: replayFight,
        skillUsable: skillUsable,
        step: step
      });
      cclegacy._RF.push({}, "a4d30RzX1hAyJQ/C3zkrquI", "combat", undefined);
      /** A number option, or its default when missing or not a finite number. */
      function opt(v, dflt) {
        return typeof v === 'number' && isFinite(v) ? v : dflt;
      }

      /** The fighter's resolved numbers for this fight (types.ts PlayerMods). The dodge time is the tuning's. */
      function playerMods(opts, tuning) {
        var env = opts.environment || {};
        return {
          slashDamageScale: opt(opts.slashDamageScale, 1),
          stabDamageScale: opt(opts.stabDamageScale, 1),
          skillDamageScale: opt(opts.skillDamageScale, 1),
          critChanceBonus: opt(opts.critChanceBonus, 0),
          staminaRegenScale: opt(opts.staminaRegenScale, 1) * opt(env.staminaRegenScale, 1),
          staminaCostScale: opt(env.staminaCostScale, 1),
          dodgeMs: Math.max(1, Math.round(tuning.dodgeWindowMs * opt(opts.dodgeScale, 1) * opt(env.dodgeScale, 1))),
          rageBelowHpShare: opt(opts.rageBelowHpShare, 0),
          rageDamageBonus: opt(opts.rageDamageBonus, 0),
          damageTakenScale: opt(opts.damageTakenScale, 1) * (env.cold ? opt(opts.coldDamageTakenScale, 1) : 1)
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

      /** The pause after a chain of strikes: the tuning's level-1 pause, shortened by Quick Hands ranks, never under
       * its floor (a tuned pause already under the floor stays as it is). */
      function playerChainPauseMs(tuning, perkRanks) {
        var q = PERKS.quickHands;
        var rank = Math.max(0, Math.min(q.maxRank, perkRanks.quickHands || 0));
        var base = tuning.playerChainPauseMs;
        if (rank === 0) return base;
        return Math.max(Math.min(q.minPauseMs, base), base - rank * q.pausePerRankMs);
      }

      /** True if a strike now would continue the current chain (it has begun, is not spent, and has not stopped for
       * longer than its keep time). */
      function chainOpen(f) {
        var p = f.player;
        return p.chainUsed > 0 && p.chainUsed < PLAYER_TIMING.chainSize && f.timeMs <= p.chainUntilMs;
      }

      /** Strikes left in the chain now: the full chain when none is running, 0 during the pause after a spent one. */
      function chainStrikesLeft(f) {
        var p = f.player;
        if (chainOpen(f)) return PLAYER_TIMING.chainSize - p.chainUsed;
        return f.timeMs < p.pauseUntilMs ? 0 : PLAYER_TIMING.chainSize;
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
            hp: Math.max(1, Math.min(maxHp, Math.round(opt(opts.startHp, maxHp)))),
            maxHp: maxHp,
            stamina: maxStamina,
            maxStamina: maxStamina,
            block: null,
            dodge: null,
            dodgeReadyAtMs: 0,
            busyUntilMs: 0,
            chainUsed: 0,
            chainUntilMs: 0,
            pauseUntilMs: 0,
            lastActionAtMs: 0,
            combo: [],
            skillRanks: skillRanks,
            perkRanks: perkRanks,
            chainGapMs: Math.max(1, Math.round(tuning.playerChainGapMs)),
            chainPauseMs: playerChainPauseMs(tuning, perkRanks),
            stunUntilMs: 0,
            mods: playerMods(opts, tuning),
            hpTick: hpTick(opts),
            skillUses: {},
            wallUntilMs: 0,
            offBalanceUntilMs: 0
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
            guardStrip: null,
            staggerReason: null
          }
        };
        if (opts.script) {
          var _loop = function _loop() {
            var a = _step.value;
            if (!type.stages.some(function (st) {
              return st.attacks.some(function (x) {
                return x.id === a.attackId;
              });
            })) throw new Error('unknown scripted attack: ' + a.attackId);
          };
          for (var _iterator = _createForOfIteratorHelperLoose(opts.script), _step; !(_step = _iterator()).done;) {
            _loop();
          }
          f.monster.script = {
            attacks: opts.script.map(function (a) {
              return {
                attackId: a.attackId,
                dir: a.dir
              };
            }),
            next: 0
          };
        }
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
        for (var _iterator2 = _createForOfIteratorHelperLoose(commands), _step2; !(_step2 = _iterator2()).done;) {
          var c = _step2.value;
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
        for (var _iterator3 = _createForOfIteratorHelperLoose(log), _step3; !(_step3 = _iterator3()).done;) {
          var s = _step3.value;
          var out = step(fight, s.commands, s.dtMs);
          for (var _iterator4 = _createForOfIteratorHelperLoose(out), _step4; !(_step4 = _iterator4()).done;) {
            var e = _step4.value;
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
        if (c.kind !== 'blockStop' && now < p.offBalanceUntilMs) return refuse(f, events, c.kind, 'offBalance');
        switch (c.kind) {
          case 'slash':
          case 'stab':
            {
              if (p.dodge) return refuse(f, events, c.kind, 'dodging');
              var counters = c.kind === 'slash' && counterable(f, c.dir);
              if (now < p.busyUntilMs && !(counters && COMBAT.counter.duringStrikeGap)) return refuse(f, events, c.kind, now < p.pauseUntilMs ? 'resting' : 'busy');
              if (counters) return counter(f, c.dir, events);
              var input = c.kind === 'slash' ? c.dir : 'C';
              // A spent chain, or one that stopped early, is over: this strike begins a new one (its combo starts empty).
              if (!chainOpen(f)) {
                p.chainUsed = 0;
                p.combo = [];
              }
              var skill = matchSkill(f, input);
              if (skill) {
                spendCounter(f, input, events);
                endBlock(f, events, 'attack');
                fireSkill(f, skill, input, events);
                if (!f.winner) checkStage(f, events);
                return;
              }
              var price = cost(f, COMBAT.staminaCost[c.kind]);
              if (p.stamina < price) return refuse(f, events, c.kind, 'noStamina');
              spendCounter(f, input, events);
              endBlock(f, events, 'attack');
              p.stamina -= price;
              p.lastActionAtMs = now;
              p.combo.push({
                input: input,
                atMs: now
              });
              var intoGuard = guardedFor(f, input, false);
              strike(f, c.kind, input, 1, 0, false, null, events);
              if (!f.winner) chainStrike(f, 0, false, events);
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
              if (now < p.dodgeReadyAtMs) return refuse(f, events, c.kind, 'recovering');
              var _price = cost(f, f.tuning.dodgeStaminaCost);
              if (p.stamina < _price) return refuse(f, events, c.kind, 'noStamina');
              endBlock(f, events, 'dodge');
              p.stamina -= _price;
              p.lastActionAtMs = now;
              p.combo = [];
              var untilMs = now + p.mods.dodgeMs;
              p.dodge = {
                side: c.side,
                startedAtMs: now,
                untilMs: untilMs
              };
              p.dodgeReadyAtMs = untilMs + COMBAT.dodge.recoveryMs;
              events.push({
                type: 'dodgeStart',
                atMs: now,
                side: c.side,
                untilMs: untilMs,
                readyAtMs: p.dodgeReadyAtMs
              });
              return;
            }
        }
      }

      // ---------------- counter ----------------

      /**
       * True if a slash along `dir` now counters the monster's attack (Eric, R-20261208-2216: "players only need to
       * attack the same direction as the monster during the period when the monster's attack is being readied"):
       * an attack is being wound up, it is in its hold (before the strike starts), the pose is its real side (not a
       * feint's first pose), the slash goes along that same side (not the opposite one), and the attack can be
       * countered (`noCounter` unset), and no other strike was made during this wind-up (one try per attack: a swing
       * at a feint's fake side or along a wrong line, a stab or a skill uses it up, after the first graceMs). Every attack kind can be: normal,
       * purple (unblockable), white (counter-only).
       */
      function counterable(f, dir) {
        var w = f.monster.windup;
        if (!w || w.counterSpent || f.timeMs >= w.strikeAtMs || w.feintAtMs !== null || w.dir !== dir) return false;
        return !attackById(currentStage(f), w.attackId).noCounter;
      }

      /**
       * An accepted strike during a wind-up that is not a counter: this attack can no longer be countered (block or
       * dodge it). A slash says why (counterMiss, before its own strike event); a stab or a skill just uses it up.
       * Not in the first COMBAT.counter.graceMs of the wind-up (a strike already on its way when the pose appeared).
       */
      function spendCounter(f, input, events) {
        var w = f.monster.windup;
        // A strike in the pose's first graceMs was started before anyone could have seen the pose: it does not count.
        if (!w || f.timeMs < w.startedAtMs + COMBAT.counter.graceMs) return;
        var was = w.counterSpent;
        w.counterSpent = true;
        if (input === 'C') return;
        var reason = f.timeMs >= w.strikeAtMs ? 'late' : was ? 'spent' : w.feintAtMs !== null && w.dir === input ? 'feint' : 'wrongLine';
        // A swing at a feint's fake side throws the player off balance: no block, dodge or strike for a moment.
        var offMs = reason === 'feint' ? COMBAT.counter.fooledMs : 0;
        if (offMs > 0) f.player.offBalanceUntilMs = f.timeMs + offMs;
        events.push({
          type: 'counterMiss',
          atMs: f.timeMs,
          dir: input,
          attackDir: w.dir,
          reason: reason,
          offBalanceUntilMs: f.player.offBalanceUntilMs
        });
      }

      /**
       * The counter (Eric, R-20261208-2216 and 2227). Costs a slash's stamina; it is not a chain strike (it uses no place in
       * the chain, starts no gap or pause and is not a combo input); the monster does not read it as a repeat and cannot
       * riposte it.
       * - Perfect (in the last fightPerfectMs of the hold): the attack is broken off (no hit, its string ends), the
       *   slash lands through the guard x counterPerfectDamageMult, and the monster is stunned for counterStaggerMs x
       *   its stage's staggerScale.
       * - Normal (earlier in the hold): the slash lands through the guard x COMBAT.counter.damageMult; the attack goes on
       *   and, at its hit time, lands as a free block (no damage, no stamina); its string continues.
       */
      function counter(f, dir, events) {
        var p = f.player;
        var m = f.monster;
        var now = f.timeMs;
        var price = cost(f, COMBAT.staminaCost.slash);
        if (p.stamina < price) return refuse(f, events, 'slash', 'noStamina');
        var w = m.windup;
        var hold = attackHoldMs(f, attackById(currentStage(f), w.attackId));
        var perfect = now >= w.strikeAtMs - fightPerfectMs(f, hold);
        endBlock(f, events, 'attack');
        p.stamina -= price;
        p.lastActionAtMs = now;
        // Not a chain strike (R-20261209-0026, agent's reading): no place in the chain, no gap or pause, not a combo input.
        w.counterSpent = true;
        if (perfect) m.windup = null;else w.countered = true;
        events.push({
          type: 'countered',
          atMs: now,
          dir: dir,
          attackId: w.attackId,
          kind: w.kind,
          perfect: perfect
        });
        strike(f, 'slash', dir, perfect ? f.tuning.counterPerfectDamageMult : COMBAT.counter.damageMult, 0, true, null, events);
        if (f.winner) return;
        if (perfect) {
          restoreGuardAfterAttack(f, w.attackId, events);
          stagger(f, Math.round(f.tuning.counterStaggerMs * currentStage(f).staggerScale), 'counter', events);
        }
        checkStage(f, events);
      }

      // ---------------- skills ----------------

      /**
       * One accepted chain strike (Eric R-20261209-0026: "three strikes and then pause(0.7s)"). The chain goes on while
       * the next strike comes within its keep time; its last strike, or a skill (`ends`), spends it: no plain strike
       * for the pause (a skill: at least its recovery). Otherwise the next one waits the chain's gap.
       */
      function chainStrike(f, recoveryMs, ends, events) {
        var p = f.player;
        var now = f.timeMs;
        var size = PLAYER_TIMING.chainSize;
        p.chainUsed = ends ? size : Math.min(size, p.chainUsed + 1);
        p.chainUntilMs = now + Math.max(PLAYER_TIMING.chainKeepMs, p.chainGapMs);
        if (p.chainUsed >= size) {
          p.pauseUntilMs = now + Math.max(p.chainPauseMs, recoveryMs);
          p.busyUntilMs = p.pauseUntilMs;
          events.push({
            type: 'chainPause',
            atMs: now,
            untilMs: p.pauseUntilMs
          });
        } else p.busyUntilMs = now + p.chainGapMs;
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
       * The skill this input would complete now: this chain's earlier strikes plus this one end with its combo, and it
       * is usable. Inputs of two chains never combine (a new chain starts with an empty combo). Several can match only
       * if one combo ends another (a longer one ending with a shorter one): the longest usable match wins, then the
       * first in SKILLS. A fired skill clears the inputs, so they never count toward the next skill.
       */
      function matchSkill(f, input) {
        var p = f.player;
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
        p.combo = [];
        p.skillUses[s.id] = (p.skillUses[s.id] || 0) + 1;
        events.push({
          type: 'skillFired',
          atMs: now,
          skillId: s.id,
          rank: rank
        });
        // The skill's last input ends the chain: the pause (or its recovery, if longer) follows.
        chainStrike(f, s.recoveryMs, true, events);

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

      /** Monster staggered (countered, stunned, or exposed after a perfect dodge): no attack, guard open, until now + ms. */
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
        m.staggerReason = reason;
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
        var hit = function hit(guardIgnored, dodgeMiss) {
          p.hp = Math.max(0, p.hp - hitDamage);
          if (dodgeMiss) events.push({
            type: 'monsterHit',
            atMs: now,
            dir: w.dir,
            damage: hitDamage,
            kind: w.kind,
            guardIgnored: guardIgnored,
            dodgeMiss: dodgeMiss
          });else events.push({
            type: 'monsterHit',
            atMs: now,
            dir: w.dir,
            damage: hitDamage,
            kind: w.kind,
            guardIgnored: guardIgnored
          });
        };
        var blockedHere = !!p.block && p.block.dir === w.dir;
        if (w.countered) {
          // A normal counter: the hit lands as a free block (Eric R-20261208-2227: "blocked the damage").
          events.push({
            type: 'blocked',
            atMs: now,
            dir: w.dir,
            damage: 0,
            staminaCost: 0,
            countered: true
          });
        } else if (now <= p.wallUntilMs && w.kind !== 'unblockable') {
          // Iron Wall: a perfect block on every side (not against a purple, unblockable attack).
          events.push({
            type: 'blocked',
            atMs: now,
            dir: w.dir,
            damage: 0,
            staminaCost: 0,
            wall: true
          });
        } else if (p.dodge) {
          // Dodge by direction (Eric, R-20261208-2120): only a dodge to a side that beats the attack avoids it; a
          // wrong-side dodge takes the full hit (no extra: a guess); a sweep or a counter-only attack cannot be dodged.
          var cls = w.dodge;
          if (cls === 'none') hit(true, 'undodgeable');else if (cls !== 'both' && cls !== p.dodge.side) hit(true, 'wrongSide');else {
            var perfect = now - p.dodge.startedAtMs <= f.tuning.perfectDodgeWindowMs;
            events.push({
              type: 'dodged',
              atMs: now,
              dir: w.dir,
              side: p.dodge.side,
              perfect: perfect
            });
            if (perfect && f.tuning.dodgeExposedMs > 0) {
              // A perfect dodge leaves the monster open like a counter, shorter (no stage scale): the string ends.
              stagger(f, Math.round(f.tuning.dodgeExposedMs), 'dodge', events);
              return;
            }
          }
        } else if (blockedHere && w.kind === 'unblockable') {
          hit(true);
        } else if (blockedHere) {
          // A block is a block at any moment (the timed parry is gone, R-20261208-2216: the counter replaced it).
          var blockCost = cost(f, Math.round(f.tuning.blockStaminaCost * (attack.blockCostScale === undefined ? 1 : attack.blockCostScale)));
          if (w.kind === 'counterOnly' || p.stamina < blockCost) {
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
                m.staggerReason = null;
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

System.register("chunks:///_virtual/config.ts", ['cc', './monsters.ts', './scene-projection.ts'], function (exports) {
  var cclegacy, MONSTER_ORDER, monsterOnScreen;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MONSTER_ORDER = module.MONSTER_ORDER;
    }, function (module) {
      monsterOnScreen = module.monsterOnScreen;
    }],
    execute: function () {
      cclegacy._RF.push({}, "6964coeOYJKPonOSnDPvL9f", "config", undefined);

      /**
       * The drawn camera and arena (Eric, R-20261208-2121: "make it more horizontal view, so the player can feel the
       * strike and dodging"; his references Infinity Blade and 范马刃牙：血之竞技场: from behind the player, the opponent at
       * about eye level). World units are metres: x across, y up, z depth from the camera. scene-projection.ts turns
       * them into screen points; the monster's screen place and size in FIGHT_LAYOUT come from here. Agent's choices.
       */
      var FIGHT_SCENE = exports('FIGHT_SCENE', {
        /** Design half height (the field of view spans the whole design screen). */
        halfH: 667,
        /** The camera: eye height, how far it looks down, vertical field of view. */
        cameraHeight: 1.5,
        tiltDeg: 5,
        fovDeg: 60,
        /** Screen y of the horizon (design px). */
        horizonY: 300,
        /** The monster: ground distance from the camera, height of its body centre, its body radius. */
        monsterZ: 4.2,
        monsterHeight: 0.95,
        monsterRadius: 0.53,
        /** The player's back: depth from the camera. A limb striking you grows to (monster depth / this) its size. */
        playerZ: 1.1,
        /** A limb pulled back in the hold sits this much farther away (share of the monster's depth). */
        holdBackShare: 0.12,
        /** A blocked limb stops this much farther away than your back (your guard is held out in front of you). */
        guardDepthShare: 1.35,
        /** ...and its hand stops this share of the way back toward where it came from (its claws or weapon reach your blade). */
        guardShortShare: 0.3,
        /** Floor: lines along the depth every `laneM`, cross lines from nearZ to farZ, `rows` of them (fewer when slow). */
        floor: {
          laneM: 0.9,
          lanes: 7,
          nearZ: 0.9,
          farZ: 40,
          rows: 12,
          reducedRows: 6,
          reducedLanes: 4
        },
        /** The wind-up leans the body this much nearer (metres); your hit pushes it this far away (metres). */
        windupLeanM: 0.22,
        recoilAwayM: {
          hit: 0.35,
          crit: 0.55,
          skill: 0.7
        },
        /** Camera life: a slow up-down bob (metres, period ms); a full dodge step moves the camera this far (metres). */
        bobM: 0.012,
        bobMs: 4200,
        dodgeFollowM: 0.12,
        colors: {
          skyTop: [10, 9, 16],
          skyHorizon: [44, 36, 58],
          farRock: [30, 26, 40],
          midRock: [22, 19, 30],
          floorNear: [40, 35, 44],
          floorFar: [58, 50, 66],
          floorLine: [170, 150, 200],
          glow: [120, 80, 160],
          vignette: [0, 0, 0],
          shadow: [0, 0, 0]
        }
      });
      /** The monster's body centre and size on screen, from the camera above. */
      var MONSTER_SPOT = monsterOnScreen(FIGHT_SCENE);
      var FIGHT_INPUT = exports('FIGHT_INPUT', {
        /** A finger that moves this far (before it became a block) is a swipe = slash. Fired while moving. */
        swipeMinDist: 70,
        /** A finger that stays within holdMaxMove for holdMs, outside the centre circle, starts a block. */
        holdMs: 100,
        holdMaxMove: 30,
        /** A tap: lifted within tapMaxMs, moved less than tapMaxMove, inside the centre circle = stab. */
        tapMaxMs: 350,
        tapMaxMove: 30,
        /** Radius of the centre circle around the monster (stab zone; no block starts inside it). It follows the
         * monster's drawn body (FIGHT_LAYOUT.bodyRadius, about 145 px since the horizontal view). */
        centreRadius: 150,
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
        /**
         * Centre of the monster = centre of the 8 directions for holds and the stab zone, and its body radius: where
         * the drawn camera (FIGHT_SCENE) puts the monster's body centre (about 0, 176 and 145 px).
         */
        monsterX: Math.round(MONSTER_SPOT.x),
        monsterY: Math.round(MONSTER_SPOT.y),
        bodyRadius: Math.round(MONSTER_SPOT.radius),
        /** Distance of the 8 hit points (damage numbers, sparks, the tutorial's marks) from the monster centre. */
        ringRadius: 255,
        markerRadius: 30,
        monsterBarY: 590,
        /** The duel's tags under the HP bar ("Zone boss · Armored · Fast"). */
        tagsY: 556,
        /** Width the monster's name may take, centred (between the Tune button and the speed row). */
        nameMaxWidth: 280,
        /** Event lines on the floor under the monster; the combo arrows and skills under them; the hint over you. */
        eventsY: -135,
        comboY: -262,
        hintY: -398,
        hintFont: 22,
        /** "Blocking ↑" / "Dodging ←" / "GUARD BROKEN": left of the player figure. statusY also places the edge strips. */
        statusX: -250,
        statusY: -455,
        playerHpY: -530,
        playerStaminaY: -585,
        /** 500, not wider: the bottom corners (about 110 x 110 above the build stamp row) are kept for the dodge buttons. */
        barWidth: 500,
        /** Frames longer than this are cut to it (a frozen tab must not swallow a whole wind-up). */
        maxFrameMs: 250,
        /** How long the controls hint stays once shown (hint-model.ts), and how long it fades. */
        hintMs: 7000,
        hintFadeMs: 1000
      });

      /**
       * Game speed: the fight clock runs at speed x real time; gestures stay in real time. Owner, 2026-12-08:
       * "can you do 0.25x, 0.5x speed?". The default is 1x again (agent's choice, 2026-12-08): after Eric's longer
       * reading time and 2.5 s rhythm (R-20261208-2216) a level-1 pose at 1x lasts 0.7 s, longer than the old 0.5x
       * pose (0.5 s real), and the beginner bot wins floors 1 to 3 at 1x. 0.25x and 0.5x stay as choices.
       */
      var FIGHT_SPEED = exports('FIGHT_SPEED', {
        choices: [0.25, 0.5, 1],
        labels: ['0.25x', '0.5x', '1x'],
        "default": 1,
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
        startGap: 30,
        length: 250,
        headLength: 26,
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
        /** The word on an attack line (COUNTER →, COUNTER →! on white, DODGE, RIPOSTE): this far out from the centre. */
        wordRadius: 284,
        wordFont: 22,
        /** Room kept between a tag and the screen edge (the arena shakes up to about 10 px). */
        tagMargin: 16,
        /** The player's block: a bar across the line this far out, this long and thick. */
        blockBarAt: 0.72,
        blockBarLength: 54,
        blockBarWidth: 8,
        /** Centre crosshair: circle radius and arm length. */
        crossRadius: 13,
        crossArm: 26,
        /** A feint's old side fades out in this many real ms; a broken guard shows for the stun. */
        feintGhostMs: 450,
        /** A slash streak across the monster / a stab ring, real ms. */
        playerFxMs: 300,
        /**
         * Idle lines are thin and see-through (Eric's prototype), but must read on a phone: review 2 found them very
         * faint, so the idle alphas went up (open 60 -> 105, its head 100 -> 150, guarded 110 -> 150, its head
         * 170 -> 200); the width stays 3 px. Agent's choice.
         */
        colors: {
          openLine: [255, 230, 80, 105],
          openHead: [255, 70, 70, 150],
          guardLine: [90, 150, 255, 150],
          guardHead: [110, 170, 255, 200],
          /** Monster staggered: everything open, brighter (strike now). */
          staggerLine: [255, 225, 90, 150],
          staggerHead: [255, 215, 70, 220],
          /** Boss roar (new stage): every line pulses dark red, faintly. */
          roarLine: [200, 30, 50, 120],
          normal: [255, 60, 60, 255],
          unblockable: [185, 90, 255, 255],
          /** White: counter-only. */
          counterOnly: [255, 250, 225, 255],
          /** A riposte (it answers a hit on its guard): orange instead of red. */
          riposte: [255, 160, 60, 255],
          /** Counter now (the hold: swipe along this line); also the perfect-dodge moment's tag. */
          counterNow: [255, 215, 70, 255],
          /** The perfect-counter window (the last part of the pose): the whole line bright gold. */
          perfectNow: [255, 240, 120, 255],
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
        /** The body leans away from the attack side by this many px at the end of the hold (and nearer: FIGHT_SCENE). */
        lean: 18,
        /** A strike that hits you stays at your edge this long (real ms) before it is pulled back. */
        hitHoldMs: 110,
        /** A hand that stops striking goes back to rest at this share of the way per 16 ms (real time). */
        relax: 0.18
      });

      /**
       * The player figure at the bottom (Eric's prototype: head, shoulders, sword in hand). Origin = the middle of
       * the shoulders' base, design pixels; sizes in units of `size`. Agent's choices.
       */
      var FIGHT_FIGURE = exports('FIGHT_FIGURE', {
        x: 0,
        y: -490,
        size: 135,
        /**
         * Since the horizontal view the figure is seen from behind (back of the head, shoulders, back, sword arm), low
         * in front of the camera, and see-through so the monster's feet and the lower lines show through it: body fill
         * alpha (0..255) and a light rim around it. Agent's choice over "hands and sword only", see fight/USE.md.
         */
        bodyAlpha: 200,
        rimAlpha: 220,
        /** Sword hand at rest, and the sword's angle (radians, 0 = pointing right, y up) and length. */
        hand: {
          x: 0.62,
          y: 0.4
        },
        restAngle: 1.8,
        swordLength: 1.25,
        /** A stab thrusts the blade away into the picture: at full reach it is drawn this share of its length. */
        stabBlade: 0.55,
        /** Where a monster's strike lands on you: this far from the screen centre on its side, this high (x size). */
        hitEdgeX: 320,
        hitY: 0.55,
        /** Slash: the hand moves through this point (above the shoulders) along the slash, +- swingReach. */
        swingCentre: {
          x: 0,
          y: 1.05
        },
        swingReach: 0.6,
        /** The blade starts this far (radians) behind the slash direction and ends pointing along it. */
        swingArc: 2.1,
        slashMs: 260,
        /** Stab: the hand pushes this far up toward the monster and back. */
        thrustReach: 0.5,
        stabMs: 240,
        /** Block: the hand goes this far toward the blocked side (from swingCentre), the blade across the line. */
        blockReach: 0.55,
        /** Dodge: the figure slides this far sideways and tilts (radians). */
        dodgeLean: 45,
        dodgeTilt: 0.08,
        /** Hit: shakes this many px for flinchMs; counter: the sword flashes gold for counterFlashMs. */
        flinch: 9,
        flinchMs: 320,
        counterFlashMs: 380,
        /** Guard broken: the sword drops to point down-right (kept above the HP bar). */
        stunAngle: -0.3,
        /**
         * The chain on the sword (Eric R-20261209-0026: three strikes, then a pause; outline 3.4 "show when the next
         * strike is ready (sword glows)"). Pips on the blade at these shares of its length (hand to tip), radius pipR:
         * lit = a strike left in the chain, dark = used. During the pause after a chain the sword at rest is lowered by
         * up to gapDroop radians and dimmed to gapBladeAlpha, and a light fill climbs the blade from the hand as the
         * pause runs out; when it ends the sword flashes bright for readyFlashMs (fight time). Agent's choices.
         */
        pipAt: [0.42, 0.62, 0.82],
        pipR: 9,
        gapDroop: 0.45,
        gapBladeAlpha: 120,
        readyFlashMs: 240
      });

      /**
       * Hit feel (Eric, R-20261208-2044, on 范马刃牙：血之竞技场: "I like the hits feel the dodging and also blocking the
       * pace is good too"). Every duration and strength of the fight's feedback in one place. All numbers are agent's
       * choices. Times are REAL ms (page clock) unless named game ms. See feel-model.ts and the fight USE.md "Feel".
       * Hit pause and shake are multiplied by the tune panel's "Hit pause" and "Screen shake" (0 = off).
       */
      var FIGHT_FEEL = exports('FIGHT_FEEL', {
        /** Hit pause (game time frozen, page clock runs) when YOUR strike lands: base + per damage point, capped. */
        hitStop: {
          baseMs: 30,
          perDamageMs: 2,
          maxMs: 100,
          /** Crits and skill hits pause longer (x this, still capped at maxMs). */
          critScale: 1.4,
          skillScale: 1.4,
          /** A strike into a covered side: a short dead stop (the clang). */
          guardedMs: 30,
          /** The blow that kills the monster. */
          killMs: 150
        },
        /** A counter: game time runs at `slowScale` for `slowMs` real ms after the hit pause. */
        counter: {
          slowScale: 0.3,
          slowMs: 280,
          flashMs: 140,
          flashAlpha: 150
        },
        /** Screen shake: amplitude (design px) and how long it takes to die out (real ms). */
        shake: {
          hit: {
            px: 5,
            ms: 120
          },
          crit: {
            px: 9,
            ms: 170
          },
          skill: {
            px: 11,
            ms: 200
          },
          guarded: {
            px: 3,
            ms: 90
          },
          /** The monster hits you (much stronger than your own hits). */
          hurt: {
            px: 14,
            ms: 260
          },
          guardBreak: {
            px: 20,
            ms: 320
          },
          blocked: {
            px: 5,
            ms: 110
          },
          wall: {
            px: 4,
            ms: 100
          },
          counter: {
            px: 7,
            ms: 150
          },
          kill: {
            px: 12,
            ms: 280
          },
          /** Shake period: the offset swings this often (real ms per full swing). */
          periodMs: 46
        },
        /** The monster on your hit: white flash, recoil away from the struck side, squash, limbs flung. */
        monster: {
          flashMs: 110,
          critFlashMs: 150,
          recoilMs: {
            hit: 160,
            crit: 200,
            skill: 220
          },
          recoilPx: {
            hit: 12,
            crit: 20,
            skill: 26
          },
          /** Squash: x grows and y shrinks by this share at the start of the recoil. */
          squash: {
            hit: 0.1,
            crit: 0.16,
            skill: 0.2
          },
          /** Idle limbs are flung out by this many body radii at the start of the recoil. */
          fling: 0.45,
          /** During the hit pause the monster trembles by this many px. */
          tremblePx: 3,
          /** Idle breathing: the body bobs this many px over this period. */
          breathePx: 3,
          breatheMs: 1800,
          /** Stagger (dazed): slow sway px and period, the body sags this many px, limbs hang down (body radii). */
          dazeSwayPx: 8,
          dazeSwayMs: 900,
          dazeSagPx: 10,
          dazeHang: {
            x: 0.72,
            y: -1.05
          },
          /** A blocked limb is held at your guard this long; a countered one is thrown back (x reach) and held. */
          blockedHoldMs: 120,
          counterThrowReach: 1.25,
          counterThrowMs: 220,
          /** Boss roar: the body swells by this share, pulsing; red rings spread out. */
          roarSwell: 0.08,
          roarRingMs: 600,
          /** Death: sinks, squashes and fades over `deathMs`. */
          deathMs: 800,
          deathSinkPx: 50
        },
        /** Damage numbers: pop from `popScale` to 1 in `popMs`, then float up and fade over `lifeMs`. */
        numbers: {
          lifeMs: 800,
          popMs: 110,
          popScale: 1.7,
          floatPxPerMs: 0.08,
          size: 40,
          critSize: 56,
          skillSize: 60,
          guardedSize: 32,
          bleedSize: 30
        },
        /** Impact: a slash streak (existing, brighter) and a burst of sparks at the impact point. */
        impact: {
          sparks: 7,
          critSparks: 11,
          sparkMs: 260,
          sparkSpeed: 0.55,
          clangSparks: 6,
          clangMs: 220,
          clangRingMs: 180
        },
        /** You get hit: red vignette at the screen edges and claw marks over your figure. */
        hurt: {
          vignetteMs: 300,
          vignetteAlpha: 170,
          breakVignetteMs: 380,
          clawMs: 260,
          recoilPx: 22,
          recoilTilt: 0.12,
          recoilMs: 320
        },
        /** Your block catches a hit: sparks at the block bar, the figure is pushed back. */
        block: {
          sparks: 8,
          sparkMs: 260,
          pushPx: 12,
          pushMs: 160,
          shards: 10,
          shardMs: 450
        },
        /** Your dodge: the figure slides `travelPx` sideways (out fast, back slower) with ghost copies behind it. */
        /**
         * A perfect dodge (core: dodged with perfect, then a stagger with reason 'dodge'): a lighter slow motion than a
         * counter's, a pale cyan flash, a small shake; the open monster is ringed in gold while it lasts.
         */
        perfectDodge: {
          slowScale: 0.5,
          slowMs: 200,
          flashMs: 120,
          flashAlpha: 90,
          shakePx: 5,
          shakeMs: 120
        },
        dodge: {
          travelPx: 230,
          outTauMs: 35,
          backTauMs: 90,
          ghosts: 3,
          ghostSpacing: 0.3,
          whiffMs: 260
        },
        /** Skill effects on screen. */
        skills: {
          /** Bleed: a drop falls from the monster every `dropEveryMs`, living `dropMs`. */
          dropEveryMs: 140,
          dropMs: 600,
          /** Iron Wall: a dome over your figure pulsing with this period; a stopped hit lights it for flashMs. */
          wallPulseMs: 700,
          wallFlashMs: 200,
          wallRadius: 1.35
        },
        /** The end of a fight: the death or victory moment before the result screen (a tap skips it). */
        endingMs: 800,
        /**
         * Reduced effects on a slow phone (frame time = moving average of real frames, `emaShare` per frame).
         * Above `reduceAboveMs`: no shake, half the particles, one ghost. Above `minimalAboveMs`: no shake, no
         * particles, no ghosts, a plain vignette. Back up when it drops under the `...BelowMs` values. A steady
         * 30 fps (33 ms, common for mini games) keeps full effects.
         */
        perf: {
          emaShare: 0.1,
          reduceAboveMs: 36,
          fullBelowMs: 30,
          minimalAboveMs: 50,
          reducedBelowMs: 42,
          ignoreAboveMs: 250
        },
        /** Tune panel ranges for the two feel sliders (x the numbers above; 0 = off). */
        sliderMax: 2
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/config2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './gestures.ts', './i18n.ts'], function (exports) {
  var _extends, cclegacy, FIGHT_INPUT, FIGHT_FEEL, gestureSliderFloors, t;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_INPUT = module.FIGHT_INPUT;
      FIGHT_FEEL = module.FIGHT_FEEL;
    }, function (module) {
      gestureSliderFloors = module.gestureSliderFloors;
    }, function (module) {
      t = module.t;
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

      /**
       * Which fights a slider's value reaches (review 2, recommended default, a guess for Eric): 'comfort' values (game
       * speed, gesture sizes, shake, hit pause) apply in every fight; 'rules' values (damage, timing, stamina, counter,
       * dodge) apply only in Practice and the tutorial. A fight that gives rewards (a duel of an Abyss run) uses the
       * game's own rule values, so the panel cannot make a floor easier. Game speed below 1x stays allowed there: it is
       * an accessibility setting (owner, 2026-12-08: "can you do 0.25x, 0.5x speed? really hard to react").
       */

      var SLIDERS = [{
        key: 'gameSpeed',
        target: 'page',
        group: 'comfort',
        min: 0.1,
        max: 2,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'monsterWindupScale',
        target: 'core',
        group: 'rules',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      },
      // Hold and gap of a level-1 monster (R-20261208-2216); deeper monsters follow the level tables in proportion.
      {
        key: 'monsterHoldLv1Ms',
        target: 'core',
        group: 'rules',
        min: 100,
        max: 2000,
        step: 10,
        unit: 'ms'
      }, {
        key: 'monsterStrikeMs',
        target: 'core',
        group: 'rules',
        min: 50,
        max: 800,
        step: 10,
        unit: 'ms'
      }, {
        key: 'monsterGapLv1Ms',
        target: 'core',
        group: 'rules',
        min: 100,
        max: 5000,
        step: 50,
        unit: 'ms'
      },
      // The player's chain (Eric R-20261209-0026: three strikes, then a 0.7 s pause). The chain's size (3) is his
      // number and has no slider; the gap stays under the chain's 500 ms keep time so a chain can always go on.
      {
        key: 'playerChainGapMs',
        target: 'core',
        group: 'rules',
        min: 100,
        max: 450,
        step: 10,
        unit: 'ms'
      }, {
        key: 'playerChainPauseMs',
        target: 'core',
        group: 'rules',
        min: 100,
        max: 2000,
        step: 10,
        unit: 'ms'
      }, {
        key: 'blockStaminaCost',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 40,
        step: 1,
        unit: ''
      }, {
        key: 'playerDamageScale',
        target: 'core',
        group: 'rules',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'monsterDamageScale',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 4,
        step: 0.05,
        unit: 'x'
      },
      // The counter's two kinds (R-20261208-2227): the perfect window (last part of the hold) and its bonus.
      {
        key: 'counterPerfectLv1Ms',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 1000,
        step: 10,
        unit: 'ms'
      }, {
        key: 'counterPerfectDamageMult',
        target: 'core',
        group: 'rules',
        min: 1,
        max: 5,
        step: 0.1,
        unit: 'x'
      }, {
        key: 'counterStaggerMs',
        target: 'core',
        group: 'rules',
        min: 200,
        max: 4000,
        step: 100,
        unit: 'ms'
      }, {
        key: 'staminaRegenScale',
        target: 'core',
        group: 'rules',
        min: 0.25,
        max: 4,
        step: 0.05,
        unit: 'x'
      },
      // The dodge system (Eric, R-20261208-2120): numbers are guesses, so each has a slider.
      {
        key: 'dodgeWindowMs',
        target: 'core',
        group: 'rules',
        min: 100,
        max: 1000,
        step: 10,
        unit: 'ms'
      }, {
        key: 'perfectDodgeWindowMs',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 400,
        step: 10,
        unit: 'ms'
      }, {
        key: 'dodgeExposedMs',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 3000,
        step: 100,
        unit: 'ms'
      }, {
        key: 'dodgeStaminaCost',
        target: 'core',
        group: 'rules',
        min: 0,
        max: 40,
        step: 1,
        unit: ''
      }, {
        key: 'swipeMinDist',
        target: 'page',
        group: 'comfort',
        min: FLOORS.swipeMinDist,
        max: 200,
        step: SWIPE_STEP,
        unit: 'px'
      }, {
        key: 'holdMs',
        target: 'page',
        group: 'comfort',
        min: FLOORS.holdMs,
        max: 400,
        step: HOLD_STEP,
        unit: 'ms'
      },
      // Hit feel (R-20261208-2044): x the FIGHT_FEEL numbers; 0 = off (some players get dizzy from shake).
      {
        key: 'screenShake',
        target: 'page',
        group: 'comfort',
        min: 0,
        max: FIGHT_FEEL.sliderMax,
        step: 0.05,
        unit: 'x'
      }, {
        key: 'hitPause',
        target: 'page',
        group: 'comfort',
        min: 0,
        max: FIGHT_FEEL.sliderMax,
        step: 0.05,
        unit: 'x'
      }];

      /** The sliders, each with its name in the game's language. */
      // defineProperty, not a getter in a spread literal: the build turns `{ ...s, get name() {} }` into an
      // Object.assign that reads the getter once, at load, in English.
      var TUNE_SLIDERS = exports('TUNE_SLIDERS', SLIDERS.map(function (s) {
        return Object.defineProperty(_extends({}, s), 'name', {
          get: function get() {
            return t('tune.slider.' + s.key);
          },
          enumerable: true
        });
      }));

      /** The panel's words about the two groups, in the game's language (keys tune.*). */
      var TUNE_TEXT = exports('TUNE_TEXT', {
        get rulesHeading() {
          return t('tune.rulesHeading');
        },
        get rulesNote() {
          return t('tune.rulesNote');
        },
        get rulesLocked() {
          return t('tune.rulesLocked');
        },
        more: function more(n) {
          return t('tune.more', {
            n: n
          });
        }
      });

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
        /** First slider row (its name line), and the distance between rows (40: twenty-two sliders, the sound row and
         * the "Practice only" heading fit above the change list). Rows: the comfort sliders, the sound row, the
         * heading, the rule sliders (tune-values.ts tuneRows). */
        firstRowY: 556,
        rowGap: 40,
        /** Height of the "Practice only" heading (a title line and one line saying where the values apply). */
        headingH: 56,
        /** The track sits this far under the row's name line; touches within trackHitH/2 of it grab the slider. */
        trackDy: 22,
        trackHalfW: 290,
        trackHitH: 40,
        /** Knob and row-name size: with 22 rows 44 apart, a knob must not touch the next row's name, and the longest
         * name ("Monster open after a perfect dodge ... (default ...)") must stay within the track's width. */
        knobRadius: 11,
        rowFont: 18,
        /** The change list: line height (font 19). It starts under the last row (TUNE_SOUND_ROW.changesGap) and shows
         * as many lines as fit above the bottom buttons; the rest is "... and n more" (Copy copies all). */
        changesLineH: 24,
        /** Bottom buttons: Reset all, Copy, Close. */
        buttonsY: -590,
        bottomButtonW: 210,
        bottomButtonH: 80,
        bottomButtonGap: 20,
        /** How long "Copied" / "Copy not available" stays. */
        noticeMs: 2500
      });

      /**
       * The sound row (platform/audio.ts): drawn under the last slider. Its name line is the on/off switch (tap
       * it), its track is the volume (drag). Saved by platform/audio.ts, not in the tune values: it is not a fight
       * feel number, so Reset all and the change list leave it alone (agent's choice).
       */
      var TUNE_SOUND_ROW = exports('TUNE_SOUND_ROW', {
        /** Space kept between the last slider track and the change list below it. */
        changesGap: 40,
        /** Half height of the name line's tap area (the on/off switch). */
        toggleHitHalfH: 20
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/create-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './i18n.ts', './names.ts'], function (exports) {
  var _extends, cclegacy, APPEARANCE_KEYS, createCharacter, GENDERS, RACE_IDS, CHARACTER, t, raceName, racePerk, raceWeakness, raceStyle;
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
    }, function (module) {
      t = module.t;
    }, function (module) {
      raceName = module.raceName;
      racePerk = module.racePerk;
      raceWeakness = module.raceWeakness;
      raceStyle = module.raceStyle;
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
          name: t('create.defaultName'),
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

      /** The appearance parts in order; each label is the text create.part.<key> (in the game's language). */
      var APPEARANCE_PARTS = exports('APPEARANCE_PARTS', APPEARANCE_KEYS.map(function (key) {
        return {
          key: key,
          get label() {
            return t('create.part.' + key);
          }
        };
      }));

      /** "2 / 4" for one appearance part. */
      function appearanceText(d, key) {
        return d.appearance[key] + 1 + ' / ' + CHARACTER.appearanceCounts[key];
      }
      function raceCard(race) {
        return {
          id: race,
          name: raceName(race),
          perk: racePerk(race),
          weakness: raceWeakness(race),
          style: raceStyle(race)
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
          message: t('create.badName', {
            max: CHARACTER.nameMaxLength
          })
        };
        return {
          ok: false,
          message: t('create.cannot', {
            reason: r.reason
          })
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/create-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character2.ts', './i18n.ts', './names.ts', './portrait.ts', './ui-page.ts', './create-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, Node, Layers, UITransform, EditBox, HorizontalTextAlignment, VerticalTextAlignment, Label, GENDERS, CHARACTER, t, genderName, raceName, drawPortrait, UI, rgba, UiPage, withName, withGender, selectableRaces, withRace, raceCard, APPEARANCE_PARTS, cycleAppearance, appearanceText, checkDraft, defaultDraft;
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
      CHARACTER = module.CHARACTER;
    }, function (module) {
      t = module.t;
    }, function (module) {
      genderName = module.genderName;
      raceName = module.raceName;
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
          this.label(t('create.title'), 40, 0, 600, UI.gold);
          this.label(t('create.name'), 24, 0, NAME_Y + 56, UI.dim);
          this.makeNameBox();
          GENDERS.forEach(function (gender, i) {
            _this2.button(i === 0 ? -125 : 125, 380, 230, 66, genderName(gender), function () {
              _this2.draft = withGender(_this2.draft, gender);
              _this2.refresh();
            }, {
              selected: _this2.draft.gender === gender
            });
          });
          selectableRaces().forEach(function (race, i) {
            var row = i < 3 ? 0 : 1;
            var x = row === 0 ? (i - 1) * 235 : (i - 3.5) * 235;
            _this2.button(x, 290 - row * 82, 220, 68, raceName(race), function () {
              _this2.draft = withRace(_this2.draft, race);
              _this2.refresh();
            }, {
              selected: _this2.draft.race === race
            });
          });
          var card = raceCard(this.draft.race);
          this.label(t('create.cardTitle', {
            name: card.name,
            style: card.style
          }), 28, 0, 140, UI.gold);
          this.label(t('create.perk', {
            perk: card.perk
          }), 22, 0, 100, UI.green);
          this.label(t('create.weakness', {
            weakness: card.weakness
          }), 22, 0, 66, UI.red);
          APPEARANCE_PARTS.forEach(function (p, i) {
            var y = -10 - i * 86;
            // Label in the gap above its row (it touched the buttons at 24 px with 56 px buttons).
            _this2.leftLabel(p.label, 20, -20, y + 25, UI.dim);
            _this2.button(40, y - 18, 70, 50, '<', function () {
              _this2.draft = cycleAppearance(_this2.draft, p.key, -1);
              _this2.refresh();
            });
            _this2.label(appearanceText(_this2.draft, p.key), 26, 150, y - 18, UI.text);
            _this2.button(260, y - 18, 70, 50, '>', function () {
              _this2.draft = cycleAppearance(_this2.draft, p.key, 1);
              _this2.refresh();
            });
          });
          if (this.message) this.label(this.message, 22, 0, -365, UI.red);
          this.button(0, -450, 480, 100, t('create.enter'), function () {
            return _this2.create();
          }, {
            primary: true
          });
          this.button(-250, -560, 180, 60, t('common.back'), function () {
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
          // Set up the EditBox BEFORE the node joins the page: it makes its text field when it first becomes active,
          // and only then reads the input mode. Added after, it made a multi-line field (a textarea: Enter typed a
          // new line, the text sat at the top of the box) instead of a one-line one.
          var box = n.addComponent(EditBox);
          box.inputMode = EditBox.InputMode.SINGLE_LINE;
          box.returnType = EditBox.KeyboardReturnType.DONE;
          box.maxLength = CHARACTER.nameMaxLength;
          box.placeholder = t('create.placeholder');
          box.string = this.draft.name;
          this.content.addChild(n);
          // Labels made by EditBox in code are centre-anchored; it places them as if top-left anchored (as in its
          // prefab), so set that up here, text centred in the box.
          for (var _i = 0, _arr = [box.textLabel, box.placeholderLabel]; _i < _arr.length; _i++) {
            var l = _arr[_i];
            if (!l) continue;
            var _t = l.node.getComponent(UITransform);
            _t.setAnchorPoint(0, 1);
            _t.setContentSize(460, 64);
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

System.register("chunks:///_virtual/dodge-buttons-view.ts", ['cc', './boot.ts', './dodge-buttons.ts', './i18n.ts'], function (exports) {
  var cclegacy, Node, Layers, UITransform, Graphics, Color, makeLabel, dodgeButtonRect, DODGE_UI, dodgeButtonAt, dodgeButtonState, t;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
      Color = module.Color;
    }, function (module) {
      makeLabel = module.makeLabel;
    }, function (module) {
      dodgeButtonRect = module.dodgeButtonRect;
      DODGE_UI = module.DODGE_UI;
      dodgeButtonAt = module.dodgeButtonAt;
      dodgeButtonState = module.dodgeButtonState;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "2553f7XZkJFD6TlnH+X9ptR", "dodge-buttons-view", undefined);
      var col = function col(c, alphaScale) {
        if (alphaScale === void 0) {
          alphaScale = 1;
        }
        return new Color(c[0], c[1], c[2], Math.round(c[3] * alphaScale));
      };
      var SIDES = ['left', 'right'];
      var DodgeButtonsView = exports('DodgeButtonsView', /*#__PURE__*/function () {
        function DodgeButtonsView(frame) {
          this.node = void 0;
          this.g = void 0;
          this.arrows = [];
          this.words = [];
          this.frame = frame;
        }
        var _proto = DodgeButtonsView.prototype;
        _proto.build = function build(parent) {
          this.node = new Node('dodge-buttons');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(this.frame.halfW * 2, this.frame.halfH * 2);
          parent.addChild(this.node);
          this.g = this.node.addComponent(Graphics);
          for (var _i = 0, _SIDES = SIDES; _i < _SIDES.length; _i++) {
            var side = _SIDES[_i];
            var r = dodgeButtonRect(side, this.frame);
            this.arrows.push(makeLabel(this.node, side === 'left' ? '←' : '→', 58, r.x, r.y + 10, col(DODGE_UI.arrow)));
            this.words.push(makeLabel(this.node, t('fight.dodgeButton'), 20, r.x, r.y - r.h / 2 + 20, col(DODGE_UI.arrow, 0.8)));
          }
        }

        /** The button under (x, y), or null. */;
        _proto.at = function at(x, y) {
          return dodgeButtonAt(x, y, this.frame);
        }

        /** Shown only while a fight runs (the end screen covers the corners). */;
        _proto.setVisible = function setVisible(on) {
          if (this.node) this.node.active = on;
        };
        _proto.update = function update(f) {
          var _this = this;
          var g = this.g;
          g.clear();
          SIDES.forEach(function (side, i) {
            var r = dodgeButtonRect(side, _this.frame);
            var s = dodgeButtonState(side, f);
            var x0 = r.x - r.w / 2,
              y0 = r.y - r.h / 2;
            var dim = s.affordable ? 1 : 0.5;
            g.fillColor = col(s.active ? DODGE_UI.fillActive : DODGE_UI.fill, dim);
            g.roundRect(x0, y0, r.w, r.h, DODGE_UI.cornerRadius);
            g.fill();
            if (s.recovery > 0) {
              // The fill drains from the top: full when the dodge starts, empty when the next dodge is ready.
              g.fillColor = col(DODGE_UI.recovery);
              g.roundRect(x0, y0, r.w, r.h * s.recovery, Math.min(DODGE_UI.cornerRadius, r.h * s.recovery / 2));
              g.fill();
            }
            g.strokeColor = col(s.ready && s.affordable ? DODGE_UI.rim : DODGE_UI.rimDim);
            g.lineWidth = s.active ? 5 : 3;
            g.roundRect(x0, y0, r.w, r.h, DODGE_UI.cornerRadius);
            g.stroke();
            _this.arrows[i].color = col(DODGE_UI.arrow, s.ready ? dim : 0.45);
            _this.words[i].color = col(DODGE_UI.arrow, (s.ready ? dim : 0.45) * 0.8);
          });
        };
        return DodgeButtonsView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/dodge-buttons.ts", ['cc', './combat.ts', './whats-new-text.ts', './config.ts'], function (exports) {
  var cclegacy, COMBAT, WHATS_NEW_LAYOUT, FIGHT_LAYOUT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      COMBAT = module.COMBAT;
    }, function (module) {
      WHATS_NEW_LAYOUT = module.WHATS_NEW_LAYOUT;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
    }],
    execute: function () {
      exports({
        dodgeButtonAt: dodgeButtonAt,
        dodgeButtonRect: dodgeButtonRect,
        dodgeButtonState: dodgeButtonState,
        fightDodgeFrame: fightDodgeFrame
      });
      cclegacy._RF.push({}, "6432fxg5CNKBLiloUAlB0c5", "dodge-buttons", undefined);
      var DODGE_UI = exports('DODGE_UI', {
        /** Space kept to the screen edge, the player bars (HP and stamina) and the bottom row (stamp, What's new). */
        edgeGap: 4,
        barGap: 6,
        bottomGap: 6,
        /** Drawn height of a button (its width is what is left beside the bars). */
        height: 120,
        /** The touch area reaches this much further out than the drawing (toward the screen edge and up). */
        hitSlop: 14,
        cornerRadius: 18,
        /** Colours [r, g, b, alpha]: ready, pressed or dodging, the recovery fill, the arrow, no stamina. */
        fill: [40, 70, 90, 150],
        fillActive: [90, 220, 255, 170],
        recovery: [90, 220, 255, 70],
        rim: [90, 220, 255, 200],
        rimDim: [110, 110, 130, 160],
        arrow: [235, 245, 255, 235],
        /** The dodge tag on a tell (lines-model.ts dodgeTag): cyan like every dodge on the page; "no dodge" red-grey. */
        tag: [120, 230, 255, 255],
        noDodge: [255, 120, 110, 255]
      });

      /** What the buttons sit beside (fight page layout and the bottom row; passed in so the layout can move). */

      /** The fight page's frame: beside its player bars, above the bottom row's What's new button. */
      function fightDodgeFrame() {
        return {
          halfW: FIGHT_LAYOUT.halfW,
          halfH: FIGHT_LAYOUT.halfH,
          barHalfW: FIGHT_LAYOUT.barWidth / 2,
          bottomRowTopY: WHATS_NEW_LAYOUT.rowY + WHATS_NEW_LAYOUT.buttonH / 2
        };
      }

      /** Where a button is drawn (centre and size, design pixels, origin at the screen centre, y up). */
      function dodgeButtonRect(side, fr) {
        var D = DODGE_UI;
        var outer = fr.halfW - D.edgeGap;
        var inner = fr.barHalfW + D.barGap;
        var w = Math.max(40, outer - inner);
        var bottom = fr.bottomRowTopY + D.bottomGap;
        var y = bottom + D.height / 2;
        var x = (inner + w / 2) * (side === 'left' ? -1 : 1);
        return {
          x: x,
          y: y,
          w: w,
          h: D.height
        };
      }

      /** The button under (x, y), or null. Its touch area is the drawing plus hitSlop toward the edge and up. */
      function dodgeButtonAt(x, y, fr) {
        var s = DODGE_UI.hitSlop;
        for (var _i = 0, _arr = ['left', 'right']; _i < _arr.length; _i++) {
          var side = _arr[_i];
          var r = dodgeButtonRect(side, fr);
          var outward = side === 'left' ? x <= r.x : x >= r.x;
          var dx = Math.abs(x - r.x) - r.w / 2;
          var dy = y - r.y;
          if (dx <= (outward ? s : 0) && dy <= r.h / 2 + s && dy >= -r.h / 2) return side;
        }
        return null;
      }

      /** How a button looks now: dodging to its side, the recovery fill (1 = just started, 0 = ready), enough stamina. */

      /**
       * Each button's look from the fight state. From a dodge's start to the end of its recovery (player.dodgeReadyAtMs
       * = dodge end + COMBAT.dodge.recoveryMs) both buttons show a fill that drains to empty; the pressed side lights.
       */
      function dodgeButtonState(side, f) {
        var p = f.player;
        var cost = p.mods.staminaCostScale === 1 ? f.tuning.dodgeStaminaCost : Math.round(f.tuning.dodgeStaminaCost * p.mods.staminaCostScale);
        var affordable = p.stamina >= cost;
        if (f.timeMs >= p.dodgeReadyAtMs && !p.dodge) return {
          active: false,
          recovery: 0,
          ready: true,
          affordable: affordable
        };
        var total = Math.max(1, p.mods.dodgeMs + COMBAT.dodge.recoveryMs);
        var recovery = Math.max(0, Math.min(1, (p.dodgeReadyAtMs - f.timeMs) / total));
        return {
          active: !!p.dodge && p.dodge.side === side,
          recovery: recovery,
          ready: false,
          affordable: affordable
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/feel-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './gestures.ts', './player-pose.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, FIGHT_LAYOUT, FIGHT_SCENE, FIGHT_FEEL, dirVector, guardPoint;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_SCENE = module.FIGHT_SCENE;
      FIGHT_FEEL = module.FIGHT_FEEL;
    }, function (module) {
      dirVector = module.dirVector;
    }, function (module) {
      guardPoint = module.guardPoint;
    }],
    execute: function () {
      exports({
        approach: approach,
        blockPoint: blockPoint,
        decay: decay,
        frameEma: frameEma,
        hitStopMs: hitStopMs,
        impactPoint: impactPoint,
        nextEffectsLevel: nextEffectsLevel,
        particleShare: particleShare,
        recoilCurve: recoilCurve,
        recoilVector: recoilVector,
        strikeTier: strikeTier
      });
      cclegacy._RF.push({}, "cefb5PooN5PuL5TRf2eD+4d", "feel-model", undefined); // Hit feel without the engine (tested by games/karaya/tests/feel-model.test.ts): hit pause, counter slow
      var FF = FIGHT_FEEL;
      var clamp01 = function clamp01(v) {
        return v <= 0 ? 0 : v >= 1 ? 1 : v;
      };
      var easeOut = function easeOut(t) {
        return 1 - (1 - clamp01(t)) * (1 - clamp01(t));
      };

      // ---------------- pure helpers ----------------

      /** 1 at `atMs`, falling evenly to 0 at atMs + ms (0 before atMs or with no time). */
      function decay(atMs, nowMs, ms) {
        if (atMs === null || nowMs < atMs || ms <= 0) return 0;
        return clamp01(1 - (nowMs - atMs) / ms);
      }

      /** Moving average of the real frame time; frames over ignoreAboveMs (a paused or hidden tab) are skipped. */
      function frameEma(prevMs, frameMs) {
        if (!(frameMs > 0) || frameMs > FF.perf.ignoreAboveMs) return prevMs;
        return prevMs + (frameMs - prevMs) * FF.perf.emaShare;
      }

      /**
       * The reduced-effects rule (with a gap between the step down and the step up, so it does not flicker):
       * full -> reduced above 36 ms a frame (under ~28 fps), reduced -> minimal above 50 ms (under 20 fps);
       * minimal -> reduced under 42 ms, reduced -> full under 30 ms. A steady 30 fps (33 ms) stays full.
       */
      function nextEffectsLevel(level, emaMs) {
        var p = FF.perf;
        if (level === 'full') return emaMs > p.minimalAboveMs ? 'minimal' : emaMs > p.reduceAboveMs ? 'reduced' : 'full';
        if (level === 'reduced') return emaMs > p.minimalAboveMs ? 'minimal' : emaMs < p.fullBelowMs ? 'full' : 'reduced';
        return emaMs < p.fullBelowMs ? 'full' : emaMs < p.reducedBelowMs ? 'reduced' : 'minimal';
      }

      /** Share of the particles drawn at each level. */
      function particleShare(level) {
        return level === 'full' ? 1 : level === 'reduced' ? 0.5 : 0;
      }

      /** How heavy a strike feels: guarded (into the guard), skill (any skill hit), crit, or a plain hit. */
      function strikeTier(e) {
        if (e.blocked) return 'guarded';
        if (e.skillId) return 'skill';
        return e.crit ? 'crit' : 'hit';
      }

      /** Real ms the game is frozen after a strike; `pause` = the tune panel's Hit pause (0 = off, 1 = as set). */
      function hitStopMs(e, pause) {
        var h = FF.hitStop;
        var tier = strikeTier(e);
        var ms = tier === 'guarded' ? h.guardedMs : h.baseMs + h.perDamageMs * Math.max(0, e.damage);
        if (tier === 'crit') ms *= h.critScale;
        if (tier === 'skill') ms *= h.skillScale;
        return Math.round(Math.min(h.maxMs, ms) * Math.max(0, pause));
      }

      /** Where an input meets the monster: its marker on the ring, or the centre for a stab. */
      function impactPoint(i) {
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

      /** Where your raised sword catches a blocked limb (in front of you, on the blocked side): sparks fly there. */
      function blockPoint(d) {
        return guardPoint(d);
      }

      /**
       * The way the monster is knocked by a hit on input i: away from the struck side and away from you (up the
       * screen, since you strike from below). A stab knocks it straight back. Unit length.
       */
      function recoilVector(i) {
        var vx = i === 'C' ? 0 : -dirVector(i).x;
        var x = vx,
          y = 0.7;
        var n = Math.hypot(x, y);
        return {
          x: x / n,
          y: y / n
        };
      }

      /** Out fast, back slower: 0 -> 1 in the first quarter, back to 0 by the end. */
      function recoilCurve(t) {
        if (t <= 0 || t >= 1) return 0;
        return t < 0.25 ? easeOut(t / 0.25) : 1 - easeOut((t - 0.25) / 0.75);
      }

      /** Moves `cur` toward `target` with time constant tauMs (frame-rate safe). */
      function approach(cur, target, dtMs, tauMs) {
        if (tauMs <= 0) return target;
        return target + (cur - target) * Math.exp(-Math.max(0, dtMs) / tauMs);
      }

      // ---------------- the feel of one fight ----------------

      /** What the monster view applies this frame. */

      var GOLD = [255, 215, 70];
      var WHITE = [255, 250, 235];
      var CYAN = [150, 235, 255];
      var BLOOD = [190, 20, 35];

      /**
       * The page keeps one per fight-page and feeds it every fight event and every frame. Views read from it.
       * All times are the page clock (real ms).
       */
      var FightFeel = exports('FightFeel', /*#__PURE__*/function () {
        function FightFeel() {
          /** The tune panel's sliders (x FIGHT_FEEL; 0 = off). */
          this.shakeStrength = 1;
          this.pauseStrength = 1;
          /** Measured average frame time and the effects level it gives. `forceLevel` (debug) overrides it. */
          this.emaMs = 1000 / 60;
          this.measuredLevel = 'full';
          this.forceLevel = null;
          this.stopUntilMs = 0;
          this.slowUntilMs = 0;
          /** The running slow motion is a perfect dodge's (lighter) rather than a counter's. */
          this.perfectSlow = false;
          this.particles = [];
          /** Real time of the last whiff (a dodged strike) and its side; claw marks on you; Iron Wall stopping a hit. */
          this.whiff = null;
          this.clawAtMs = null;
          this.wallFlashAtMs = null;
          /** A screen-wide flash (counter, victory) drawn over everything. */
          this.flash = null;
          this.vignette = null;
          /** A clang ring at the guard line (a strike into a covered side). */
          this.clang = null;
          this.shakes = [];
          this.hit = null;
          this.monsterFlash = null;
          this.nextDropAtMs = 0;
          this.seq = 0;
        }
        var _proto = FightFeel.prototype;
        _proto.reset = function reset() {
          this.stopUntilMs = 0;
          this.slowUntilMs = 0;
          this.perfectSlow = false;
          this.particles = [];
          this.shakes = [];
          this.hit = null;
          this.monsterFlash = null;
          this.whiff = null;
          this.clawAtMs = null;
          this.wallFlashAtMs = null;
          this.flash = null;
          this.vignette = null;
          this.clang = null;
          this.nextDropAtMs = 0;
        }

        /** How fast game time runs now (x the game speed): 0 in a hit pause, slow after a counter, else 1. */;
        _proto.timeScale = function timeScale(nowMs) {
          if (nowMs < this.stopUntilMs) return 0;
          if (nowMs < this.slowUntilMs) return this.perfectSlow ? FF.perfectDodge.slowScale : FF.counter.slowScale;
          return 1;
        };
        _proto.onEvent = function onEvent(e, nowMs) {
          switch (e.type) {
            case 'strike':
              {
                var tier = strikeTier(e);
                var at = impactPoint(e.input);
                this.stopUntilMs = Math.max(this.stopUntilMs, nowMs + hitStopMs(e, this.pauseStrength));
                this.addShake(FF.shake[tier], nowMs);
                if (tier === 'guarded') {
                  this.clang = {
                    x: at.x,
                    y: at.y,
                    atMs: nowMs
                  };
                  this.burst('spark', at, FF.impact.clangSparks, FF.impact.sparkSpeed, FF.impact.clangMs, WHITE, 4, 0);
                  break;
                }
                // The recoil starts when the pause ends; the white flash shows at once.
                this.hit = {
                  startMs: this.stopUntilMs,
                  tier: tier,
                  vec: recoilVector(e.input)
                };
                this.monsterFlash = {
                  atMs: nowMs,
                  ms: this.stopUntilMs - nowMs + (tier === 'hit' ? FF.monster.flashMs : FF.monster.critFlashMs)
                };
                var n = tier === 'hit' ? FF.impact.sparks : FF.impact.critSparks;
                this.burst('spark', at, n, FF.impact.sparkSpeed * (tier === 'hit' ? 1 : 1.4), FF.impact.sparkMs, tier === 'hit' ? WHITE : GOLD, tier === 'hit' ? 4 : 6, 0);
                break;
              }
            case 'countered':
              {
                if (!e.perfect) {
                  // A normal counter (Eric R-20261208-2227): a lighter effect than the perfect one: no slow motion, no
                  // screen flash, a block's shake and a few gold sparks.
                  this.addShake(FF.shake.blocked, nowMs);
                  this.burst('spark', blockPoint(e.dir), FF.block.sparks, FF.impact.sparkSpeed, FF.block.sparkMs, GOLD, 4, 0);
                  break;
                }
                // A perfect counter: the old parry's feel (slow motion, gold flash, shake, many sparks).
                this.perfectSlow = false;
                this.slowUntilMs = Math.max(this.stopUntilMs, nowMs) + FF.counter.slowMs;
                this.flash = {
                  rgb: [255, 240, 180],
                  atMs: nowMs,
                  ms: FF.counter.flashMs,
                  alpha: FF.counter.flashAlpha
                };
                this.addShake(FF.shake.counter, nowMs);
                this.burst('spark', blockPoint(e.dir), FF.block.sparks + 4, FF.impact.sparkSpeed * 1.5, FF.block.sparkMs, GOLD, 6, 0);
                break;
              }
            case 'blocked':
              if (e.wall) {
                this.wallFlashAtMs = nowMs;
                this.addShake(FF.shake.wall, nowMs);
              } else {
                this.addShake(FF.shake.blocked, nowMs);
                this.burst('spark', blockPoint(e.dir), FF.block.sparks, FF.impact.sparkSpeed, FF.block.sparkMs, CYAN, 4, 0);
              }
              break;
            case 'monsterHit':
              this.addShake(FF.shake.hurt, nowMs);
              this.vignette = {
                atMs: nowMs,
                ms: FF.hurt.vignetteMs,
                alpha: FF.hurt.vignetteAlpha
              };
              this.clawAtMs = nowMs;
              break;
            case 'guardBreak':
              this.addShake(FF.shake.guardBreak, nowMs);
              this.vignette = {
                atMs: nowMs,
                ms: FF.hurt.breakVignetteMs,
                alpha: FF.hurt.vignetteAlpha
              };
              this.clawAtMs = nowMs;
              this.burst('shard', blockPoint(e.dir), FF.block.shards, FF.impact.sparkSpeed * 0.9, FF.block.shardMs, CYAN, 9, 0.0012);
              break;
            case 'dodged':
              this.whiff = {
                dir: e.dir,
                atMs: nowMs
              };
              if (e.perfect) {
                // A perfect dodge: a short, lighter slow motion than a counter's, a pale cyan flash, a small shake.
                var P = FF.perfectDodge;
                this.slowUntilMs = Math.max(this.slowUntilMs, nowMs + P.slowMs);
                this.perfectSlow = true;
                this.flash = {
                  rgb: [170, 240, 255],
                  atMs: nowMs,
                  ms: P.flashMs,
                  alpha: P.flashAlpha
                };
                this.addShake({
                  px: P.shakePx,
                  ms: P.shakeMs
                }, nowMs);
              }
              break;
            case 'bleedHit':
              this.monsterFlash = {
                atMs: nowMs,
                ms: FF.monster.flashMs * 0.6
              };
              this.burst('drop', {
                x: FIGHT_LAYOUT.monsterX,
                y: FIGHT_LAYOUT.monsterY
              }, 3, 0.15, FF.skills.dropMs, BLOOD, 6, 0.0009);
              break;
            case 'death':
              if (e.who === 'monster') this.stopUntilMs = Math.max(this.stopUntilMs, nowMs + Math.round(FF.hitStop.killMs * Math.max(0, this.pauseStrength)));else this.vignette = {
                atMs: nowMs,
                ms: FF.endingMs,
                alpha: 210
              };
              this.addShake(FF.shake.kill, nowMs);
              break;
            case 'fightOver':
              if (e.winner === 'player') this.flash = {
                rgb: GOLD,
                atMs: nowMs,
                ms: 300,
                alpha: 90
              };
              break;
          }
        }

        /** Once per frame: measure the frame, move particles, drip bleed. */;
        _proto.frame = function frame(frameMs, nowMs, f) {
          this.emaMs = frameEma(this.emaMs, frameMs);
          this.measuredLevel = nextEffectsLevel(this.measuredLevel, this.emaMs);
          var dt = Math.max(0, Math.min(100, frameMs));
          this.particles = this.particles.filter(function (p) {
            p.ageMs += dt;
            if (p.ageMs >= p.lifeMs) return false;
            p.vy -= p.fall * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            return true;
          });
          var b = f.monster.bleed;
          if (b && !f.winner && nowMs >= this.nextDropAtMs) {
            this.nextDropAtMs = nowMs + FF.skills.dropEveryMs;
            var a = this.jitter() * Math.PI * 2;
            var r = FIGHT_LAYOUT.bodyRadius * 0.6 * this.jitter();
            this.burst('drop', {
              x: FIGHT_LAYOUT.monsterX + Math.cos(a) * r,
              y: FIGHT_LAYOUT.monsterY + Math.sin(a) * r * 0.6
            }, 1, 0.02, FF.skills.dropMs, BLOOD, 5, 0.0008);
          }
        }

        /** The whole arena's offset now (px); none when shake is off or the effects are reduced. */;
        _proto.shake = function shake(nowMs) {
          if (this.level !== 'full' || this.shakeStrength <= 0) return {
            x: 0,
            y: 0
          };
          var amp = 0;
          this.shakes = this.shakes.filter(function (s) {
            return nowMs < s.atMs + s.ms;
          });
          for (var _iterator = _createForOfIteratorHelperLoose(this.shakes), _step; !(_step = _iterator()).done;) {
            var s = _step.value;
            var k = decay(s.atMs, nowMs, s.ms);
            amp = Math.max(amp, s.px * k * k);
          }
          amp *= this.shakeStrength;
          if (amp <= 0) return {
            x: 0,
            y: 0
          };
          var w = nowMs / FF.shake.periodMs * Math.PI * 2;
          return {
            x: amp * Math.sin(w),
            y: amp * 0.6 * Math.cos(w * 1.3)
          };
        }

        /** The monster's reaction to your last hit. */;
        _proto.monster = function monster(nowMs) {
          var M = FF.monster;
          var out = {
            flash: 0,
            offset: {
              x: 0,
              y: 0
            },
            scaleX: 1,
            scaleY: 1,
            fling: 0,
            away: 0
          };
          if (this.monsterFlash) out.flash = decay(this.monsterFlash.atMs, nowMs, this.monsterFlash.ms);
          var h = this.hit;
          if (!h) return out;
          if (nowMs < h.startMs) {
            // In the hit pause: frozen in the white flash, trembling.
            out.offset = {
              x: Math.sin(nowMs / 9) * M.tremblePx,
              y: 0
            };
            out.flash = 1;
            return out;
          }
          var t = (nowMs - h.startMs) / M.recoilMs[h.tier];
          if (t >= 1) {
            this.hit = null;
            return out;
          }
          var c = recoilCurve(t);
          out.offset = {
            x: h.vec.x * M.recoilPx[h.tier] * c,
            y: h.vec.y * M.recoilPx[h.tier] * c
          };
          out.scaleX = 1 + M.squash[h.tier] * c;
          out.scaleY = 1 - M.squash[h.tier] * c;
          out.fling = c;
          out.away = FIGHT_SCENE.recoilAwayM[h.tier] * c;
          return out;
        }

        /** The screen-wide flash now: colour and alpha (0..255), or null. */;
        _proto.screenFlash = function screenFlash(nowMs) {
          var f = this.flash;
          if (!f) return null;
          var k = decay(f.atMs, nowMs, f.ms);
          return k > 0 ? {
            rgb: f.rgb,
            alpha: Math.round(f.alpha * k)
          } : null;
        }

        /** The red vignette's alpha (0..255) at the screen edges now. */;
        _proto.vignetteAlpha = function vignetteAlpha(nowMs) {
          var v = this.vignette;
          return v ? Math.round(v.alpha * decay(v.atMs, nowMs, v.ms)) : 0;
        };
        _proto.addShake = function addShake(s, nowMs) {
          this.shakes.push({
            px: s.px,
            ms: s.ms,
            atMs: nowMs
          });
        }

        /** A deterministic 0..1 sequence (no Math.random, so tests are stable). */;
        _proto.jitter = function jitter() {
          this.seq = (this.seq * 1103515245 + 12345) % 2147483648;
          return this.seq / 2147483648;
        }

        /** n particles spread evenly around a point, fewer on a slow phone (none at 'minimal'). */;
        _proto.burst = function burst(kind, at, n, speed, lifeMs, rgb, size, fall) {
          var count = Math.round(n * particleShare(this.level));
          for (var i = 0; i < count; i++) {
            var a = i / count * Math.PI * 2 + this.jitter() * 0.6;
            var v = speed * (0.6 + 0.6 * this.jitter());
            this.particles.push({
              kind: kind,
              x: at.x,
              y: at.y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              ageMs: 0,
              lifeMs: lifeMs * (0.7 + 0.3 * this.jitter()),
              rgb: rgb,
              size: size,
              fall: fall
            });
          }
        };
        _createClass(FightFeel, [{
          key: "level",
          get: function get() {
            return this.forceLevel || this.measuredLevel;
          }
        }]);
        return FightFeel;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/feel-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './feel-model.ts', './gestures.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, Node, Layers, UITransform, Graphics, FIGHT_LAYOUT, FIGHT_FEEL, FIGHT_FIGURE, decay, dirVector;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Graphics = module.Graphics;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_FEEL = module.FIGHT_FEEL;
      FIGHT_FIGURE = module.FIGHT_FIGURE;
    }, function (module) {
      decay = module.decay;
    }, function (module) {
      dirVector = module.dirVector;
    }],
    execute: function () {
      cclegacy._RF.push({}, "79470DsdZVJkpbf4AxSwk2m", "feel-view", undefined);
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, Math.max(0, Math.min(255, Math.round(a))));
      };
      function graphicsNode(parent, name) {
        var n = new Node(name);
        n.layer = Layers.Enum.UI_2D;
        n.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
        parent.addChild(n);
        var g = n.addComponent(Graphics);
        g.lineCap = Graphics.LineCap.ROUND;
        return g;
      }

      /** The upper half circle (left end to right end over the top) as a path. */
      function dome(g, cx, cy, r) {
        var n = 24;
        for (var i = 0; i <= n; i++) {
          var a = Math.PI * (1 - i / n);
          if (i === 0) g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);else g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
      }
      var FeelView = exports('FeelView', /*#__PURE__*/function () {
        function FeelView() {
          this.arenaG = void 0;
          this.screenG = void 0;
        }
        var _proto = FeelView.prototype;
        /** `arena` shakes with the fight; `top` sits over the labels and never shakes. */
        _proto.build = function build(arena, top) {
          this.arenaG = graphicsNode(arena, 'feel-arena');
          this.screenG = graphicsNode(top, 'feel-screen');
        }

        /** The top node, so the page can keep it just under the end screen. */;
        _proto.update = function update(feel, f, nowMs, playerX) {
          var g = this.arenaG;
          g.clear();
          this.drawWall(g, feel, f, nowMs, playerX);
          this.drawWhiff(g, feel, nowMs);
          this.drawClaws(g, feel, nowMs, playerX);
          this.drawClang(g, feel, nowMs);
          this.drawParticles(g, feel);
          var s = this.screenG;
          s.clear();
          this.drawVignette(s, feel, nowMs);
          var fl = feel.screenFlash(nowMs);
          if (fl) {
            s.fillColor = rgba(fl.rgb[0], fl.rgb[1], fl.rgb[2], fl.alpha);
            s.rect(-FIGHT_LAYOUT.halfW, -FIGHT_LAYOUT.halfH, FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
            s.fill();
          }
        };
        _proto.drawParticles = function drawParticles(g, feel) {
          for (var _iterator = _createForOfIteratorHelperLoose(feel.particles), _step; !(_step = _iterator()).done;) {
            var p = _step.value;
            var k = 1 - p.ageMs / p.lifeMs;
            var c = rgba(p.rgb[0], p.rgb[1], p.rgb[2], 255 * k);
            if (p.kind === 'spark') {
              // A short streak along its motion.
              g.strokeColor = c;
              g.lineWidth = Math.max(1.5, p.size * k);
              g.moveTo(p.x, p.y);
              g.lineTo(p.x - p.vx * 40, p.y - p.vy * 40);
              g.stroke();
            } else if (p.kind === 'shard') {
              // A spinning sliver of the broken guard.
              var a = p.ageMs / 60,
                r = p.size;
              g.fillColor = c;
              g.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
              g.lineTo(p.x + Math.cos(a + 2.5) * r * 0.5, p.y + Math.sin(a + 2.5) * r * 0.5);
              g.lineTo(p.x + Math.cos(a + 3.8) * r * 0.5, p.y + Math.sin(a + 3.8) * r * 0.5);
              g.close();
              g.fill();
            } else {
              // A falling drop: round bottom, pointed top.
              g.fillColor = c;
              g.circle(p.x, p.y, p.size * 0.7);
              g.fill();
              g.moveTo(p.x - p.size * 0.6, p.y + p.size * 0.2);
              g.lineTo(p.x, p.y + p.size * 1.6);
              g.lineTo(p.x + p.size * 0.6, p.y + p.size * 0.2);
              g.close();
              g.fill();
            }
          }
        }

        /** A strike into a covered side: a bright ring and a star of short lines at the guard line. */;
        _proto.drawClang = function drawClang(g, feel, nowMs) {
          var c = feel.clang;
          if (!c) return;
          var k = decay(c.atMs, nowMs, FIGHT_FEEL.impact.clangRingMs);
          if (k <= 0) return;
          g.strokeColor = rgba(200, 230, 255, 255 * k);
          g.lineWidth = 4;
          g.circle(c.x, c.y, 10 + (1 - k) * 34);
          g.stroke();
          g.lineWidth = 3;
          for (var i = 0; i < 4; i++) {
            var a = i * Math.PI / 4 + 0.2,
              r = 18 + 14 * k;
            g.moveTo(c.x - Math.cos(a) * r, c.y - Math.sin(a) * r);
            g.lineTo(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
          }
          g.stroke();
        }

        /** A dodged strike: the monster's swing carries on through the spot you just left. */;
        _proto.drawWhiff = function drawWhiff(g, feel, nowMs) {
          var w = feel.whiff;
          if (!w) return;
          var k = decay(w.atMs, nowMs, FIGHT_FEEL.dodge.whiffMs);
          if (k <= 0) return;
          var v = dirVector(w.dir);
          // From the monster's side toward the camera, through the spot you left and on past it (it grows as it nears).
          var sx = FIGHT_LAYOUT.monsterX + v.x * 150,
            sy = FIGHT_LAYOUT.monsterY + v.y * 150 - 60;
          var spotX = FIGHT_FIGURE.x,
            spotY = FIGHT_FIGURE.y + FIGHT_FIGURE.size * 0.6;
          var ex = spotX + (spotX - sx) * 0.35,
            ey = spotY + (spotY - sy) * 0.35;
          var t = 1 - k;
          // The streak runs from the monster to below where you stood, its tail catching up as it fades.
          var ax = sx + (ex - sx) * Math.max(0, t * 1.6 - 0.6),
            ay = sy + (ey - sy) * Math.max(0, t * 1.6 - 0.6);
          var bx = sx + (ex - sx) * Math.min(1, 0.4 + t * 1.6),
            by = sy + (ey - sy) * Math.min(1, 0.4 + t * 1.6);
          for (var _i = 0, _arr = [[0, 30, 70], [0, 9, 220], [-26, 4, 120], [26, 4, 120]]; _i < _arr.length; _i++) {
            var _arr$_i = _arr[_i],
              off = _arr$_i[0],
              wdt = _arr$_i[1],
              a = _arr$_i[2];
            g.strokeColor = rgba(255, 235, 225, a * k);
            g.lineWidth = wdt;
            g.moveTo(ax + off, ay);
            g.lineTo(bx + off, by);
            g.stroke();
          }
        }

        /** You got hit: three red claw marks across your figure. */;
        _proto.drawClaws = function drawClaws(g, feel, nowMs, playerX) {
          var k = decay(feel.clawAtMs, nowMs, FIGHT_FEEL.hurt.clawMs);
          if (k <= 0) return;
          var grow = Math.min(1, (1 - k) * 4);
          var cx = FIGHT_FIGURE.x + playerX,
            cy = FIGHT_FIGURE.y + FIGHT_FIGURE.size * 0.3;
          g.lineWidth = 8;
          g.strokeColor = rgba(255, 60, 50, 255 * k);
          for (var i = -1; i <= 1; i++) {
            var x0 = cx - 80 + i * 34,
              y0 = cy + 75,
              x1 = cx + 55 + i * 34,
              y1 = cy - 65;
            g.moveTo(x0, y0);
            g.lineTo(x0 + (x1 - x0) * grow, y0 + (y1 - y0) * grow);
          }
          g.stroke();
        }

        /** Iron Wall: a shimmering dome over your figure while it lasts, lit up when it stops a hit. */;
        _proto.drawWall = function drawWall(g, feel, f, nowMs, playerX) {
          var up = f.player.wallUntilMs > f.timeMs && !f.winner;
          var lit = decay(feel.wallFlashAtMs, nowMs, FIGHT_FEEL.skills.wallFlashMs);
          if (!up && lit <= 0) return;
          var cx = FIGHT_FIGURE.x + playerX,
            cy = FIGHT_FIGURE.y - 10,
            r = FIGHT_FIGURE.size * FIGHT_FEEL.skills.wallRadius;
          var pulse = 0.5 + 0.5 * Math.sin(nowMs / FIGHT_FEEL.skills.wallPulseMs * Math.PI * 2);
          // Ending soon (last 0.6 s of fight time): it flickers.
          var left = f.player.wallUntilMs - f.timeMs;
          var flicker = up && left < 600 && Math.floor(nowMs / 70) % 2 === 0 ? 0.4 : 1;
          if (lit > 0) {
            g.fillColor = rgba(180, 230, 255, 90 * lit);
            dome(g, cx, cy, r);
            g.close();
            g.fill();
          }
          g.strokeColor = rgba(160, 225, 255, (110 + 90 * pulse + 60 * lit) * flicker);
          g.lineWidth = 5 + 5 * lit;
          dome(g, cx, cy, r);
          g.stroke();
          g.strokeColor = rgba(255, 225, 140, (50 + 60 * pulse) * flicker);
          g.lineWidth = 2;
          dome(g, cx, cy, r - 12);
          g.stroke();
          // A few shimmer ribs that drift along the dome.
          g.strokeColor = rgba(200, 240, 255, (60 + 80 * pulse) * flicker);
          for (var i = 0; i < 5; i++) {
            var a = Math.PI * ((i + 0.5) / 5 + 0.04 * Math.sin(nowMs / 400 + i));
            g.moveTo(cx + Math.cos(a) * (r - 22), cy + Math.sin(a) * (r - 22));
            g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
          }
          g.stroke();
        }

        /** The red vignette at the screen edges: stacked frames, darkest at the edge (one plain frame at minimal). */;
        _proto.drawVignette = function drawVignette(g, feel, nowMs) {
          var a = feel.vignetteAlpha(nowMs);
          if (a <= 0) return;
          var steps = feel.level === 'minimal' ? 1 : 7,
            w = feel.level === 'minimal' ? 40 : 18;
          for (var i = 0; i < steps; i++) {
            var inset = i * w + w / 2;
            g.strokeColor = rgba(220, 20, 30, a * (1 - i / steps) * (steps === 1 ? 0.7 : 1));
            g.lineWidth = w;
            g.rect(-FIGHT_LAYOUT.halfW + inset, -FIGHT_LAYOUT.halfH + inset, (FIGHT_LAYOUT.halfW - inset) * 2, (FIGHT_LAYOUT.halfH - inset) * 2);
            g.stroke();
          }
        };
        _proto.destroy = function destroy() {
          if (this.arenaG && this.arenaG.node.isValid) this.arenaG.node.destroy();
          if (this.screenG && this.screenG.node.isValid) this.screenG.node.destroy();
        };
        _createClass(FeelView, [{
          key: "screenNode",
          get: function get() {
            return this.screenG.node;
          }
        }]);
        return FeelView;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/fight-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './combat2.ts', './combat.ts', './monsters.ts', './skills.ts', './config.ts', './feel-model.ts', './feel-view.ts', './frame.ts', './fight-sounds-view.ts', './gestures.ts', './lines-view.ts', './monster-view.ts', './player-view.ts', './player-pose.ts', './scene-model.ts', './scene-view.ts', './upright-cover.ts', './pause-menu.ts', './tune-panel.ts', './whats-new.ts', './dodge-buttons.ts', './dodge-buttons-view.ts', './tune-store.ts', './tune-values.ts', './hit.ts', './hint-model.ts', './i18n.ts', './names.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, Node, Layers, UITransform, input, Input, Graphics, makeLabel, createFight, chainOpen, COMBAT, MONSTERS, SKILLS, FIGHT_LAYOUT, FIGHT_SPEED, FIGHT_MONSTERS, FIGHT_INPUT, FIGHT_FEEL, FIGHT_SCENE, FIGHT_PICKER, strikeTier, FightFeel, FeelView, speedButtonRect, runFightFrame, speedButtonAt, playFightEvent, Gestures, dirVector, LinesView, MonsterView, PlayerView, playerHitPoint, cameraNow, SceneView, uprightShown, PauseMenu, TunePanel, WhatsNew, fightDodgeFrame, DodgeButtonsView, setTuneValue, tuneValues, coreChanged, fightTuning, inside, textUnits, wrapText, FIGHT_HINT, hintAlpha, t, monsterName, skillName, stageName, monsterDescription;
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
      chainOpen = module.chainOpen;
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
      FIGHT_FEEL = module.FIGHT_FEEL;
      FIGHT_SCENE = module.FIGHT_SCENE;
      FIGHT_PICKER = module.FIGHT_PICKER;
    }, function (module) {
      strikeTier = module.strikeTier;
      FightFeel = module.FightFeel;
    }, function (module) {
      FeelView = module.FeelView;
    }, function (module) {
      speedButtonRect = module.speedButtonRect;
      runFightFrame = module.runFightFrame;
      speedButtonAt = module.speedButtonAt;
    }, function (module) {
      playFightEvent = module.playFightEvent;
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
      playerHitPoint = module.playerHitPoint;
    }, function (module) {
      cameraNow = module.cameraNow;
    }, function (module) {
      SceneView = module.SceneView;
    }, function (module) {
      uprightShown = module.uprightShown;
    }, function (module) {
      PauseMenu = module.PauseMenu;
    }, function (module) {
      TunePanel = module.TunePanel;
    }, function (module) {
      WhatsNew = module.WhatsNew;
    }, function (module) {
      fightDodgeFrame = module.fightDodgeFrame;
    }, function (module) {
      DodgeButtonsView = module.DodgeButtonsView;
    }, function (module) {
      setTuneValue = module.setTuneValue;
      tuneValues = module.tuneValues;
    }, function (module) {
      coreChanged = module.coreChanged;
      fightTuning = module.fightTuning;
    }, function (module) {
      inside = module.inside;
      textUnits = module.textUnits;
      wrapText = module.wrapText;
    }, function (module) {
      FIGHT_HINT = module.FIGHT_HINT;
      hintAlpha = module.hintAlpha;
    }, function (module) {
      t = module.t;
    }, function (module) {
      monsterName = module.monsterName;
      skillName = module.skillName;
      stageName = module.stageName;
      monsterDescription = module.monsterDescription;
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

      /** Splits text into lines at most `max` units wide (Latin letter = 1, Chinese character = 2: pages/common/hit.ts). */
      var wrap = wrapText;

      /** How a fight ends for the page that started it (campaign mode). */

      /**
       * How the page is opened. Only monsterId: the standalone fight (end screen with Fight again and the monster
       * list). With onEnd (a floor of the Abyss): no end-screen buttons; onEnd is called a moment after the fight
       * ends. With onBack (practice from the town): the end screen also has "Back to town".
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
          /** The arena behind the duel: cave backdrop, floor, vignette (scene-view.ts; the drawn camera: scene-projection.ts). */
          this.sceneView = new SceneView();
          /** The two dodge buttons in the bottom corners (dodge-buttons.ts), beside the bars, above the bottom row. */
          this.dodgeButtons = new DodgeButtonsView(fightDodgeFrame());
          /** Hit feel (feel-model.ts): hit pause, slow motion, shake, recoil, particles, vignette. Debug: page.feel. */
          this.feel = new FightFeel();
          this.feelView = new FeelView();
          /** The monster, the lines, the player and the effects: this node shakes; bars and text stay still. */
          this.arena = void 0;
          /** The death or victory moment before the result screen (page clock), and whether a tap may skip it. */
          this.endingUntilMs = null;
          this.endWon = false;
          this.skipArmed = false;
          /** Strikes seen this frame (so several numbers at one spot fan out). */
          this.frameStrikes = 0;
          /** Debug only (browser handle): page time x this; 0 freezes the page, 0.1 plays it 10 times slower. */
          this.debugClockScale = 1;
          /** The shared "Turn your phone upright" cover showed last frame (pages/common/upright-cover.ts). */
          this.wasSideways = false;
          /** The pause menu (pause-menu.ts): while it is open the fight is paused and every touch goes to it. */
          this.pause = void 0;
          /** createFight options on top of opts.fight, set by restartWith (the tutorial changes them per step). */
          this.fightExtra = null;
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
          /** The 'start' hint was shown once on this page (a restart does not show it again). */
          this.hintStarted = false;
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
          /** Page clock at which onEnd is called (a reward fight's end screen), or null. A page-clock time, not a timer:
           * nothing can fire after exit(), and no panel can open while it is pending. */
          this.endCallAtMs = null;
          this.endCall = null;
          /** The page has been left (exit): update does nothing more. */
          this.left = false;
          /** Something of the opener's covers the fight (the tutorial's "Training done"): no panel, no Pause, no "?". */
          this.covered = false;
          /** The monster's tags under its HP bar. */
          this.tagsLabel = void 0;
          /** The "?" button's label, and the page clock when the hint was last opened (null = not shown). */
          this.helpLabel = void 0;
          this.hintFromMs = null;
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
          this.arena = new Node('arena');
          this.arena.layer = Layers.Enum.UI_2D;
          this.arena.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          root.addChild(this.arena);
          // The arena is opaque now (the scene): it goes under the bars, strips and flash drawn by this.g.
          this.sceneView.build(this.arena, root);
          this.arena.setSiblingIndex(0);
          this.sceneView.vignetteNode.setSiblingIndex(1);
          this.monsterView.build(this.arena);
          this.linesView.build(this.arena);
          this.playerView.build(this.arena);
          this.monsterView.buildFront(this.arena);
          this.monsterName = makeLabel(root, '', 34, 0, FIGHT_LAYOUT.monsterBarY + 44, C_TEXT);
          this.monsterHpText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.monsterBarY, C_TEXT);
          this.tagsLabel = makeLabel(root, this.opts.tags || '', 20, 0, FIGHT_LAYOUT.tagsY, C_ORANGE);
          this.monsterState = makeLabel(root, '', 26, FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY + 135, C_GOLD);
          for (var i = 0; i < 3; i++) this.eventLabels.push(makeLabel(root, '', i === 0 ? 42 : 28, 0, FIGHT_LAYOUT.eventsY - (i === 0 ? 0 : 20 + i * 34), C_TEXT));
          this.comboLabel = makeLabel(root, '', 48, 0, FIGHT_LAYOUT.comboY, C_TEXT);
          this.skillsLabel = makeLabel(root, '', 20, 0, FIGHT_LAYOUT.comboY - 46, C_DIM);
          this.hintLabel = makeLabel(root, FIGHT_HINT.text, FIGHT_LAYOUT.hintFont, 0, FIGHT_LAYOUT.hintY, C_TEXT);
          this.helpLabel = makeLabel(root, '?', 30, FIGHT_HINT.button.x, FIGHT_HINT.button.y, C_TEXT);
          this.statusLabel = makeLabel(root, '', 28, FIGHT_LAYOUT.statusX, FIGHT_LAYOUT.statusY, C_CYAN);
          this.hpText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.playerHpY, C_TEXT);
          this.staminaText = makeLabel(root, '', 22, 0, FIGHT_LAYOUT.playerStaminaY, C_TEXT);
          FIGHT_SPEED.labels.forEach(function (text, i) {
            var r = speedButtonRect(i);
            _this.speedLabels.push(makeLabel(root, text, 24, r.x, r.y, C_TEXT));
          });

          // Effects: sparks etc. in the arena (shaken), vignette and flashes over the labels (not shaken).
          this.feelView.build(this.arena, root);
          this.dodgeButtons.build(root);
          this.overlay = new Node('overlay');
          this.overlay.layer = Layers.Enum.UI_2D;
          this.overlay.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          root.addChild(this.overlay);
          this.overlayG = this.addGraphics(this.overlay);
          var P = FIGHT_PICKER;
          this.resultTitle = makeLabel(this.overlay, '', 70, 0, P.titleY, C_TEXT);
          this.resultInfo = makeLabel(this.overlay, '', P.infoFont, 0, P.infoY, C_DIM);
          if (!this.opts.onEnd) {
            this.buttons.push(this.makeButton(0, P.againY, 380, 90, t('fight.again'), function () {
              return _this.startFight(_this.monsterId);
            }));
            makeLabel(this.overlay, t('fight.pickTitle'), 26, 0, P.pickTitleY, C_DIM);
            FIGHT_MONSTERS.forEach(function (id, i) {
              var col = i % P.columns,
                row = Math.floor(i / P.columns);
              var x = (col - (P.columns - 1) / 2) * (P.buttonW + P.gapX);
              var y = P.firstRowY - row * (P.buttonH + P.gapY);
              var b = _this.makeButton(x, y, P.buttonW, P.buttonH, t('fight.pickButton', {
                floor: MONSTERS[id].floor,
                name: monsterName(id)
              }), function () {
                return _this.startFight(id);
              });
              b.monsterId = id;
              _this.buttons.push(b);
            });
            var back = this.opts.onBack;
            if (back) {
              var _y = P.firstRowY - Math.ceil(FIGHT_MONSTERS.length / P.columns) * (P.buttonH + P.gapY) - 10;
              this.buttons.push(this.makeButton(0, _y, 380, 80, t('common.backToTown'), function () {
                return back();
              }));
            }
          }
          // Above the end screen, so the stamp, What's new and Tune also work after a fight.
          this.news = new WhatsNew(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH);
          this.tune = new TunePanel(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH, function (was) {
            return _this.onTuneClosed(was);
          });
          var leave = this.opts.leave;
          this.pause = new PauseMenu(root, FIGHT_LAYOUT.halfW, FIGHT_LAYOUT.halfH, leave ? [leave] : [], function () {});
          input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
          input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
          input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
          // Debug handle for the browser build (inspect fight / log from the console). Never read by game code.
          globalThis.karayaFightPage = this;
          this.startFight(this.monsterId);
        };
        _proto.exit = function exit() {
          this.left = true;
          this.endCallAtMs = null;
          this.endCall = null;
          this.endingUntilMs = null;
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
          if (this.tune.isOpen || !this.panelsAllowed()) return;
          this.letGoForPanel();
          this.tune.open(!this.fight.winner, !!this.opts.rewardFight);
        }

        /** Opens the What's new panel: the fight pauses, a held block is let go (sent when the fight resumes). */;
        _proto.openNews = function openNews() {
          if (this.news.isOpen || !this.panelsAllowed()) return;
          this.letGoForPanel();
          this.news.open();
        }

        /** Opens the pause menu: the fight pauses, a held block is let go (sent when the fight resumes). */;
        _proto.openPause = function openPause() {
          if (this.pause.isOpen || this.fight.winner || !this.panelsAllowed()) return;
          this.letGoForPanel();
          this.pause.open();
        }

        /**
         * False during the victory/defeat moment, while a reward fight waits to hand over its result, and while the
         * opener covers the fight: a panel opened then would be pulled away (or hidden under the cover).
         */;
        _proto.panelsAllowed = function panelsAllowed() {
          return this.endingUntilMs === null && this.endCallAtMs === null && !this.covered;
        }

        /** The opener covers the fight (true) or uncovers it: no panel, Pause, "?" or dodge button while covered. */;
        _proto.setCovered = function setCovered(on) {
          if (this.covered === on) return;
          this.covered = on;
          if (on) this.letGoForPanel();
        }

        /** A new fight with these createFight options on top of opts.fight (and its monster, if given). */;
        _proto.restartWith = function restartWith(extra) {
          this.fightExtra = extra;
          this.startFight(extra.monsterId || this.opts.monsterId);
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
          // A reward fight never restarts (its rules are the game's own; Reset all there only changes Practice's).
          if (!this.opts.rewardFight && !this.fight.winner && coreChanged(openedWith, tuneValues())) this.startFight(this.monsterId);
        };
        _proto.startFight = function startFight(monsterId) {
          var _this2 = this;
          this.monsterId = monsterId;
          this.gestures.reset();
          this.speedTouches = {};
          this.pending = [];
          this.log = [];
          var extra = _extends({}, this.opts.fight || {}, this.fightExtra || {});
          // A duel uses the run's seed for its own monster (replayable); Practice and other monsters a random one.
          var seed = this.opts.seed !== undefined && monsterId === this.opts.monsterId ? this.opts.seed : Math.floor(Math.random() * 0x7fffffff);
          this.fight = createFight(_extends({}, extra, {
            seed: seed,
            monsterId: monsterId,
            tuning: _extends({}, fightTuning(tuneValues(), !this.opts.rewardFight), extra.tuning || {})
          }));
          // Only the skills this fighter knows, three to a line (all ten would run off a phone screen).
          var known = SKILLS.filter(function (k) {
            return (_this2.fight.player.skillRanks[k.id] || 0) > 0;
          }).map(function (k) {
            return t('fight.skillListItem', {
              name: skillName(k.id),
              combo: k.combo.map(function (i) {
                return ARROW[i];
              }).join('')
            });
          });
          var rows = [];
          for (var i = 0; i < known.length; i += 3) rows.push(known.slice(i, i + 3).join('   '));
          this.skillsLabel.string = known.length ? rows.slice(0, 2).join('\n') + (rows.length > 2 ? '   …' : '') : t('fight.noSkills', {
            level: SKILLS[0].unlockLevel
          });
          this.endSent = false;
          this.eventLines = [];
          for (var _iterator = _createForOfIteratorHelperLoose(this.popups), _step; !(_step = _iterator()).done;) {
            var p = _step.value;
            p.label.node.destroy();
          }
          this.popups = [];
          this.flash = null;
          this.feel.reset();
          this.endingUntilMs = null;
          this.endCallAtMs = null;
          this.endCall = null;
          this.skipArmed = false;
          // The controls hint: from the first fight's start only where the opener asks for it ('start'); else on "?".
          this.hintFromMs = (this.opts.hint || 'button') === 'start' && !this.hintStarted ? this.clockMs : null;
          this.hintStarted = true;
          this.monsterView.reset();
          this.linesView.reset();
          this.playerView.reset();
          this.overlay.active = false;
          this.setMonsterName(this.displayName());
        };
        _proto.update = function update(dtSeconds) {
          if (this.left) return;
          var dt = dtSeconds * this.debugClockScale;
          // Holds are judged on the page clock of the frame START, the moment step() applies the commands
          // (see frame.ts); only the fight clock is scaled by the speed, and by the hit feel: 0 during a hit
          // pause, slow after a counter (the core is stepped with dtMs 0 / less, never told; replays match the log).
          this.tune.update(dt * 1000);
          var sideways = uprightShown();
          var wasSideways = this.wasSideways;
          this.wasSideways = sideways;
          this.pause.showButton(!this.fight.winner && !this.tune.isOpen && !this.news.isOpen && !this.covered); // never over a panel
          if (sideways && !wasSideways) this.letGoForPanel();
          var tv = tuneValues();
          this.feel.shakeStrength = tv.screenShake;
          this.feel.pauseStrength = tv.hitPause;
          this.frameStrikes = 0;
          if (!this.fight.winner && !this.tune.isOpen && !this.news.isOpen && !this.pause.isOpen && !sideways) {
            var _events = runFightFrame(this.fight, this.gestures, this.pending, this.log, this.clockMs, dt * 1000, tv.gameSpeed * this.feel.timeScale(this.clockMs), FIGHT_LAYOUT.maxFrameMs);
            for (var _iterator2 = _createForOfIteratorHelperLoose(_events), _step2; !(_step2 = _iterator2()).done;) {
              var e = _step2.value;
              this.onEvent(e);
            }
            if (this.opts.onEvents && _events.length) this.opts.onEvents(_events);
          }
          this.clockMs += dt * 1000;
          this.feel.frame(dt * 1000, this.clockMs, this.fight);
          if (this.endingUntilMs !== null && this.clockMs >= this.endingUntilMs) this.finishEnding();
          this.draw(dt * 1000);
          if (this.endCallAtMs !== null && this.clockMs >= this.endCallAtMs && this.endCall) {
            // Last: the opener may show another page (this one's exit runs then).
            var call = this.endCall;
            this.endCallAtMs = null;
            this.endCall = null;
            call();
          }
        }

        /** The death or victory moment is over (or a tap skipped it): the result screen. */;
        _proto.finishEnding = function finishEnding() {
          if (this.endingUntilMs === null) return;
          this.endingUntilMs = null;
          this.skipArmed = false;
          this.showResult(this.endWon);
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
          if (uprightShown()) return;
          if (this.tune.isOpen) {
            this.tune.down(id, p.x, p.y);
            return;
          }
          if (this.news.isOpen) {
            this.news.down(id, p.x, p.y);
            return;
          }
          if (this.pause.isOpen) {
            this.pause.down(id, p.x, p.y);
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
          if (this.pause.buttonAt(p.x, p.y)) {
            this.speedTouches[id] = true;
            this.openPause();
            return;
          }
          if (this.opts.claimTouch && this.opts.claimTouch(p.x, p.y)) {
            this.speedTouches[id] = true;
            return;
          }
          if (this.helpShown() && inside(FIGHT_HINT.button, p.x, p.y)) {
            // The "?" button: the controls hint on or off; the gestures never see this finger.
            this.speedTouches[id] = true;
            this.hintFromMs = this.hintFromMs !== null && hintAlpha(this.clockMs - this.hintFromMs) > 0 ? null : this.clockMs;
            return;
          }
          if (this.fight.winner) {
            if (this.endingUntilMs !== null) this.skipArmed = true;
            return;
          }
          var dodgeSide = this.dodgeButtons.at(p.x, p.y);
          if (dodgeSide) {
            // A corner dodge button: dodges at once (on the press); the gestures never see this finger.
            this.speedTouches[id] = true;
            this.pending.push({
              kind: 'dodge',
              side: dodgeSide
            });
            return;
          }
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
          if (this.news.isOpen || this.pause.isOpen) return;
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
          if (this.pause.isOpen) {
            delete this.speedTouches[id];
            this.pause.up(id, p.x, p.y);
            return;
          }
          if (this.speedTouches[id]) {
            delete this.speedTouches[id];
            return;
          }
          if (this.fight.winner) {
            // A finger that went down during the death/victory moment skips it; it presses nothing.
            if (this.endingUntilMs !== null) {
              if (this.skipArmed) this.finishEnding();
              return;
            }
            for (var _iterator3 = _createForOfIteratorHelperLoose(this.buttons), _step3; !(_step3 = _iterator3()).done;) {
              var b = _step3.value;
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
          for (var _iterator4 = _createForOfIteratorHelperLoose(cs), _step4; !(_step4 = _iterator4()).done;) {
            var c = _step4.value;
            this.pending.push(c);
          }
        }

        // ---------------- events -> text, popups, flashes ----------------
        ;

        _proto.onEvent = function onEvent(e) {
          var m = MONSTERS[this.monsterId];
          var roarMs = e.type === 'stageChange' && m.stages[e.stage] ? m.stages[e.stage].introMs : 0;
          this.linesView.onEvent(e, this.clockMs, roarMs);
          this.monsterView.onEvent(e, this.clockMs);
          this.playerView.onEvent(e, this.clockMs);
          this.feel.onEvent(e, this.clockMs);
          playFightEvent(e);
          switch (e.type) {
            case 'strike':
              {
                var at = this.inputPos(e.input);
                var N = FIGHT_FEEL.numbers;
                var tier = strikeTier(e);
                var color = tier === 'guarded' ? C_DIM : tier === 'hit' ? C_TEXT : C_GOLD;
                var size = tier === 'guarded' ? N.guardedSize : tier === 'skill' ? N.skillSize : tier === 'crit' ? N.critSize : N.size;
                // Several hits at one spot in one frame (Piercing Thrust) fan out sideways.
                var n = this.frameStrikes++;
                var fan = [0, -70, 70][n % 3],
                  rise = n % 3 * 30;
                this.popup(e.crit ? e.damage + '!' : String(e.damage), at.x + fan, at.y + 20 + rise, color, size, tier === 'guarded' ? 1.2 : N.popScale);
                if (e.blocked && !e.skillId) this.say(t('fight.ev.guarded'), C_DIM);else if (e.crit && !e.skillId) this.say(t('fight.ev.critical'), C_GOLD);
                break;
              }
            case 'skillFired':
              {
                this.say(t('fight.ev.skill', {
                  name: skillName(e.skillId)
                }), C_GOLD);
                break;
              }
            case 'countered':
              this.say(t(e.perfect ? 'fight.ev.perfectCounter' : 'fight.ev.countered'), e.perfect ? C_GOLD : C_CYAN);
              break;
            case 'counterMiss':
              this.say(t(e.reason === 'feint' ? 'fight.ev.counterFeint' : e.reason === 'late' ? 'fight.ev.counterLate' : 'fight.ev.counterWrong'), C_DIM);
              break;
            case 'blocked':
              if (!e.countered) this.say(e.wall ? t('fight.ev.wall') : t('fight.ev.blocked', {
                n: e.staminaCost
              }), C_CYAN);
              break;
            case 'bleedHit':
              this.popup('-' + e.damage, FIGHT_LAYOUT.monsterX + 70, FIGHT_LAYOUT.monsterY - 40, rgba(220, 40, 50), FIGHT_FEEL.numbers.bleedSize, 1.3);
              break;
            case 'skillImmune':
              this.say(t('fight.ev.immune'), C_DIM);
              this.popup(t('fight.ev.immune'), FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY + 110, C_DIM, 34, 1.2);
              break;
            case 'skillEffect':
              if (e.effect === 'bleed') this.say(t('fight.ev.bleeding'), rgba(230, 60, 70));else if (e.effect === 'guardStrip') this.say(t('fight.ev.guardStripped'), C_GOLD);else this.say(t('fight.ev.ironWall'), C_CYAN);
              break;
            case 'skillEffectEnd':
              if (e.effect === 'wall') this.say(t('fight.ev.wallDown'), C_DIM);else if (e.effect === 'guardStrip') this.say(t('fight.ev.guardBack'), C_DIM);
              break;
            case 'dodged':
              this.say(t(e.perfect ? 'fight.ev.perfectDodge' : 'fight.ev.dodged'), e.perfect ? C_GOLD : C_CYAN);
              break;
            case 'monsterHit':
              this.say(t(e.dodgeMiss === 'wrongSide' ? 'fight.ev.hitWrongWay' : e.dodgeMiss === 'undodgeable' && e.kind === 'normal' ? 'fight.ev.hitNoDodge' : e.guardIgnored ? e.kind === 'unblockable' ? 'fight.ev.hitUnblockable' : 'fight.ev.hitCounterOnly' : 'fight.ev.hit', {
                n: e.damage
              }), C_RED);
              this.hurtPopup(e.dir, e.damage, 44);
              break;
            case 'refused':
              if (e.reason === 'noStamina') this.say(t('fight.ev.noStamina'), C_RED);else if (e.reason === 'stunned') this.say(t('fight.ev.stunnedSelf'), C_DIM);else if (e.reason === 'busy') this.say(t('fight.ev.tooFast'), C_DIM);else if (e.reason === 'resting') this.say(t('fight.ev.resting'), C_DIM);else if (e.reason === 'dodging') this.say(t('fight.ev.dodging'), C_DIM);else if (e.reason === 'recovering') this.say(t('fight.ev.dodgeNotReady'), C_DIM);
              break;
            // notBlocking: a release after the core already ended the block; nothing to show
            case 'blockEnd':
              if (e.reason === 'noStamina' && this.fight.player.stunUntilMs === 0) this.say(t('fight.ev.blockDropped'), C_RED);
              break;
            case 'guardBreak':
              this.say(t('fight.ev.guardBroken', {
                n: e.damage
              }), C_RED);
              this.hurtPopup(e.dir, e.damage, 48);
              break;
            case 'guardBreakEnd':
              this.say(t('fight.ev.standBack'), C_CYAN);
              break;
            case 'windupStart':
              if (e.riposte) this.say(t('fight.ev.riposte'), C_ORANGE);else if (e.kind === 'unblockable') this.say(t('fight.ev.purple'), C_PURPLE);else if (e.kind === 'counterOnly') this.say(t('fight.ev.white'), rgba(255, 250, 225));
              break;
            case 'windupFeint':
              this.say(t('fight.ev.feint'), C_ORANGE);
              break;
            case 'guardChange':
              if (e.reason === 'read') this.say(t('fight.ev.reads'), C_DIM);
              break;
            case 'stageChange':
              this.stageAtMs = e.atMs;
              this.say(t('fight.ev.stage', {
                name: stageName(this.monsterId, e.stage)
              }), C_RED);
              this.flashScreen(C_RED);
              this.setMonsterName(t('fight.nameWithStage', {
                name: this.displayName(),
                stage: stageName(this.monsterId, e.stage)
              }));
              break;
            case 'staggerStart':
              this.say(t(e.reason === 'counter' ? 'fight.ev.staggered' : e.reason === 'dodge' ? 'fight.ev.open' : 'fight.ev.stunned'), C_GOLD);
              break;
            case 'fightOver':
              // The death or victory moment plays first (FIGHT_FEEL.endingMs; a tap skips it), then the result.
              this.gestures.reset();
              this.endWon = e.winner === 'player';
              this.endingUntilMs = this.clockMs + FIGHT_FEEL.endingMs;
              this.say(t(this.endWon ? 'fight.ev.victory' : 'fight.ev.defeated'), this.endWon ? C_GOLD : C_RED);
              break;
          }
        }

        /** The opener's title for its own monster, else the monster's name. */;
        _proto.displayName = function displayName() {
          return this.opts.title && this.monsterId === this.opts.monsterId ? this.opts.title : monsterName(this.monsterId);
        }

        /** The name between the Tune button and the speed row: smaller type for long names so it never overlaps them. */;
        _proto.setMonsterName = function setMonsterName(text) {
          this.monsterName.string = text;
          this.monsterName.fontSize = Math.min(34, Math.floor(FIGHT_LAYOUT.nameMaxWidth / (0.56 * textUnits(text)))); // a Chinese character counts 2
          this.monsterName.lineHeight = Math.round(this.monsterName.fontSize * 1.25);
        };
        _proto.say = function say(text, color) {
          this.eventLines.unshift({
            text: text,
            color: color
          });
          this.eventLines.length = Math.min(this.eventLines.length, 3);
        };
        _proto.popup = function popup(text, x, y, color, size, pop) {
          if (pop === void 0) {
            pop = 1;
          }
          var label = makeLabel(this.root, text, size, x, y, color);
          label.node.setSiblingIndex(this.overlay.getSiblingIndex()); // under the end screen
          if (pop !== 1) label.node.setScale(pop, pop, 1);
          this.popups.push({
            label: label,
            x: x,
            y: y,
            ageMs: 0,
            color: color,
            pop: pop
          });
        }

        /** Your damage taken rises from where the strike met you (kept clear of the screen edge). */;
        _proto.hurtPopup = function hurtPopup(dir, damage, size) {
          var at = playerHitPoint(dir);
          this.popup('-' + damage, Math.max(-FIGHT_LAYOUT.halfW + 90, Math.min(FIGHT_LAYOUT.halfW - 90, at.x)), at.y + 40, C_RED, size, FIGHT_FEEL.numbers.popScale);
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
          this.resultTitle.string = t(won ? 'fight.youWin' : 'fight.youDied');
          this.resultTitle.color = won ? C_GOLD : C_RED;
          var mt = MONSTERS[this.monsterId];
          this.resultInfo.string = wrap(t('fight.resultInfo', {
            name: monsterName(mt.id),
            floor: mt.floor,
            desc: monsterDescription(mt.id).join(t('common.sentenceJoin'))
          }), FIGHT_PICKER.infoChars);
          var onEnd = this.opts.onEnd;
          if (onEnd && !this.endSent) {
            // A floor fight: no end-screen buttons; the opener shows the result page a moment later.
            this.endSent = true;
            this.resultInfo.string = '';
            var fight = this.fight,
              log = this.log;
            this.endCall = function () {
              return onEnd({
                won: won,
                fight: fight,
                log: log
              });
            };
            this.endCallAtMs = this.clockMs + CAMPAIGN_END_DELAY_MS;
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
          var sh = this.feel.shake(this.clockMs);
          this.arena.setPosition(sh.x, sh.y, 0);
          // The camera: a slow breathing bob, and it follows a share of your dodge step (the floor and walls slide).
          this.sceneView.update(cameraNow(FIGHT_SCENE, this.clockMs, this.playerView.offsetX / FIGHT_FEEL.dodge.travelPx), this.feel.level);
          this.monsterView.update(f, this.clockMs, this.feel.monster(this.clockMs), {
            roaring: this.isRoaring(f),
            playerShiftX: this.playerView.offsetX
          });
          this.linesView.update(f, this.clockMs);
          this.playerView.update(f, this.clockMs, this.feel.level);
          this.feelView.update(this.feel, f, this.clockMs, this.playerView.offsetX);
          this.drawDodgeBand(g, f);
          this.dodgeButtons.setVisible(!this.overlay.active && !this.covered);
          this.dodgeButtons.update(f);
          this.drawPlayer(g, f);
          this.drawTexts(f);
          this.drawSpeed(g);
          this.drawHelp(g);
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
          this.hpText.string = t('fight.hp', {
            hp: Math.ceil(p.hp),
            max: p.maxHp
          });
          this.staminaText.string = t('fight.stamina', {
            n: Math.floor(p.stamina)
          });
        };
        _proto.drawTexts = function drawTexts(f) {
          var m = f.monster;
          var roaring = this.isRoaring(f);
          this.monsterState.string = m.phase === 'staggered' ? t(m.staggerReason === 'dodge' ? 'fight.state.open' : 'fight.state.staggered') : roaring ? t('fight.state.roar', {
            name: stageName(m.typeId, m.stage).toUpperCase()
          }) : '';
          this.monsterState.color = roaring ? C_RED : C_GOLD;
          for (var i = 0; i < this.eventLabels.length; i++) {
            var line = this.eventLines[i];
            var l = this.eventLabels[i];
            l.string = line && !this.overlay.active ? line.text : ''; // the end screen sits over these lines
            if (line) l.color = rgba(line.color.r, line.color.g, line.color.b, i === 0 ? 255 : 150);
          }
          var combo = f.player.combo.slice(-3);
          this.comboLabel.string = combo.length ? combo.map(function (c) {
            return ARROW[c.input];
          }).join('  ') : ' ';
          var fresh = combo.length > 0 && chainOpen(f);
          this.comboLabel.color = fresh ? C_TEXT : C_DIM;
          var b = f.player.block,
            d = f.player.dodge;
          var stunned = f.player.stunUntilMs > f.timeMs;
          this.statusLabel.string = stunned ? t('fight.status.guardBroken') : d ? t('fight.status.dodging', {
            arrow: d.side === 'left' ? '←' : '→'
          }) : b ? t('fight.status.blocking', {
            arrow: ARROW[b.dir]
          }) : ' ';
          this.statusLabel.color = stunned ? C_RED : C_CYAN;
          var fade = this.hintFromMs === null || this.overlay.active || this.covered ? 0 : hintAlpha(this.clockMs - this.hintFromMs);
          this.hintLabel.node.active = fade > 0;
          this.hintLabel.color = rgba(235, 235, 240, Math.round(255 * fade));
          this.tagsLabel.node.active = !this.overlay.active && this.monsterId === this.opts.monsterId;
        }

        /** The boss roars: a later stage began and its intro is still running. */;
        _proto.isRoaring = function isRoaring(f) {
          var m = f.monster;
          return m.stage > 0 && !m.windup && m.phase === 'idle' && f.timeMs < this.stageAtMs + MONSTERS[m.typeId].stages[m.stage].introMs;
        }

        /** The "?" button shows in fights opened with the 'button' hint (Practice), while the fight runs. */;
        _proto.helpShown = function helpShown() {
          return (this.opts.hint || 'button') === 'button' && !this.fight.winner && !this.covered;
        }

        /** The "?" button under Pause (lit while the hint shows). */;
        _proto.drawHelp = function drawHelp(g) {
          var on = this.helpShown();
          this.helpLabel.node.active = on;
          if (!on) return;
          var b = FIGHT_HINT.button;
          var lit = this.hintFromMs !== null && hintAlpha(this.clockMs - this.hintFromMs) > 0;
          g.fillColor = lit ? rgba(70, 70, 92) : rgba(45, 45, 58);
          g.strokeColor = lit ? C_GOLD : rgba(110, 110, 130);
          g.lineWidth = lit ? 3 : 2;
          g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 12);
          g.fill();
          g.stroke();
          this.helpLabel.color = lit ? C_GOLD : C_TEXT;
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
          var N = FIGHT_FEEL.numbers;
          var life = N.lifeMs;
          this.popups = this.popups.filter(function (p) {
            p.ageMs += frameMs;
            if (p.ageMs >= life) {
              p.label.node.destroy();
              return false;
            }
            // Pops big, settles in popMs, then floats up and fades.
            var k = 1 + (p.pop - 1) * Math.max(0, 1 - p.ageMs / N.popMs);
            p.label.node.setScale(k, k, 1);
            p.label.node.setPosition(p.x, p.y + p.ageMs * N.floatPxPerMs, 0);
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
          for (var _iterator5 = _createForOfIteratorHelperLoose(this.buttons), _step5; !(_step5 = _iterator5()).done;) {
            var b = _step5.value;
            var current = b.monsterId === this.monsterId;
            g.fillColor = current ? rgba(70, 90, 140) : rgba(50, 50, 66);
            g.strokeColor = b.label.string === t('fight.again') ? C_GOLD : rgba(150, 150, 170);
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

          /** The panel open over the fight (Tune, What's new, Pause), or null. An opener drawing over the fight (the
           * tutorial) hides its own marks while one is open, so they never cover the panel. */
        }, {
          key: "openPanel",
          get: function get() {
            return this.tune.isOpen ? 'tune' : this.news.isOpen ? 'news' : this.pause.isOpen ? 'pause' : null;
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

System.register("chunks:///_virtual/fight-sounds-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './audio.ts', './fight-sounds.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, playSound, fightSounds;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      playSound = module.playSound;
    }, function (module) {
      fightSounds = module.fightSounds;
    }],
    execute: function () {
      exports('playFightEvent', playFightEvent);
      cclegacy._RF.push({}, "97684vu5jpEs4HWGPqVhhti", "fight-sounds-view", undefined); // Plays the sounds of one fight event (the mapping is fight-sounds.ts, the playing platform/audio.ts).
      function playFightEvent(e) {
        for (var _iterator = _createForOfIteratorHelperLoose(fightSounds(e)), _step; !(_step = _iterator()).done;) {
          var c = _step.value;
          playSound(c.name, {
            volume: c.volume,
            rate: c.rate
          });
        }
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/fight-sounds.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        fightSounds: fightSounds,
        hitVolume: hitVolume
      });
      cclegacy._RF.push({}, "ac0f8S84GtD/51qlhLF+MAM", "fight-sounds", undefined); // Which sounds a fight event makes, without the engine (tested by games/karaya/tests/fight-sounds.test.ts).
      // fight-sounds-view.ts plays them. Stronger hits are louder; the pitch is varied per play by platform/audio.ts.
      // Every choice here is an agent's (guesses list in games/karaya/docs/guesses.md, section 声音).
      // See games/karaya/docs/components/audio/USE.md.
      /** Hit loudness from the damage: a 12 slash is about 0.8, a big skill hit 1. */
      var HIT_VOLUME = exports('HIT_VOLUME', {
        base: 0.55,
        perDamage: 1 / 50,
        min: 0.55,
        max: 1,
        critBonus: 0.15
      });
      function hitVolume(damage, crit) {
        if (crit === void 0) {
          crit = false;
        }
        var v = HIT_VOLUME.base + Math.max(0, damage) * HIT_VOLUME.perDamage + (crit ? HIT_VOLUME.critBonus : 0);
        return Math.max(HIT_VOLUME.min, Math.min(HIT_VOLUME.max, v));
      }
      var cue = function cue(name, volume, rate) {
        if (volume === void 0) {
          volume = 1;
        }
        if (rate === void 0) {
          rate = 1;
        }
        return {
          name: name,
          volume: volume,
          rate: rate
        };
      };

      /** The sounds for one fight event, in the order they start (all start in the same frame). */
      function fightSounds(e) {
        switch (e.type) {
          case 'strike':
            {
              var swing = e.attack === 'stab' ? cue('stab', 0.9) : cue('slash', 0.8);
              if (e.blocked) return [swing, cue('hitGuard', 0.8)];
              // A crit sounds a little lower and heavier as well as louder.
              return [swing, cue('hitFlesh', hitVolume(e.damage, e.crit), e.crit ? 0.9 : 1)];
            }
          case 'skillFired':
            return [cue('skill')];
          case 'blocked':
            return [cue('block', e.wall ? 0.7 : 0.9)];
          case 'countered':
            return e.perfect ? [cue('counter')] : [cue('counter', 0.55, 1.15)];
          case 'guardBreak':
            return [cue('guardBreak'), cue('playerHurt', hitVolume(e.damage))];
          case 'dodgeStart':
            return [cue('dodge')];
          case 'monsterHit':
            return [cue('playerHurt', hitVolume(e.damage)), cue('hitFlesh', hitVolume(e.damage) * 0.8, 0.8)];
          case 'environmentHit':
            return [cue('playerHurt', 0.4)];
          case 'windupStart':
            if (e.kind === 'unblockable') return [cue('windupUnblockable')];
            if (e.kind === 'counterOnly') return [cue('windupCounterOnly')];
            return [cue('windup', e.riposte ? 1 : 0.8)];
          case 'windupFeint':
            return [cue('windup', 0.6, 1.15)];
          case 'staggerStart':
            return [cue('monsterStagger', e.reason === 'counter' ? 1 : 0.7)];
          case 'stageChange':
            return [cue('bossRoar')];
          case 'bleedHit':
            return [cue('hitFlesh', 0.4, 1.2)];
          case 'fightOver':
            return [cue(e.winner === 'player' ? 'win' : 'lose')];
          default:
            return [];
        }
      }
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
        fromFloor: 1,
        toFloor: 25,
        environment: {}
      }, {
        id: 2,
        fromFloor: 26,
        toFloor: 50,
        environment: {
          staminaRegenScale: 0.9
        }
      },
      // "slower dodge" read as a 10% shorter dodge, like the Dwarf's weakness (agent).
      {
        id: 3,
        fromFloor: 51,
        toFloor: 75,
        environment: {
          dodgeScale: 0.9
        }
      }, {
        id: 4,
        fromFloor: 76,
        toFloor: 100,
        environment: {
          staminaCostScale: 1.15,
          cold: true
        }
      },
      // "lose small HP over time": 0.5 HP per second (agent).
      {
        id: 5,
        fromFloor: 101,
        toFloor: 125,
        environment: {
          hpLossPerSec: 0.5
        }
      }, {
        id: 6,
        fromFloor: 126,
        toFloor: 150,
        environment: null
      }, {
        id: 7,
        fromFloor: 151,
        toFloor: 175,
        environment: null
      }, {
        id: 8,
        fromFloor: 176,
        toFloor: 200,
        environment: null
      }, {
        id: 9,
        fromFloor: 201,
        toFloor: 225,
        environment: null
      }, {
        id: 10,
        fromFloor: 226,
        toFloor: 250,
        environment: null
      }]);
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/floors2.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './floors.ts', './monsters.ts', './names.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, monsterLevelForFloor, isBossFloor, copyCharacter, addWin, addGold, markFloorCleared, CHARACTER, RACES, ZONES, FLOORS, MONSTER_ORDER, MONSTERS, tieredMonsterName, monsterDescription;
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
    }, function (module) {
      tieredMonsterName = module.tieredMonsterName;
      monsterDescription = module.monsterDescription;
      exports('roman', module.roman);
    }],
    execute: function () {
      exports({
        applyFloorResult: applyFloorResult,
        canFight: canFight,
        floorFightOptions: floorFightOptions,
        floorInfo: floorInfo,
        goldForWin: goldForWin,
        nextFloor: nextFloor,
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
          name: tieredMonsterName(monsterId, tier),
          level: tier > 1 ? monsterLevelForFloor(floor) : type.level,
          boss: isBossFloor(floor),
          zoneBoss: floor % FLOORS.zoneBossEvery === 0,
          hpScale: hpScale,
          damageScale: damageScale,
          maxHp: Math.max(1, Math.round(type.maxHp * hpScale)),
          zone: zoneOf(floor),
          description: monsterDescription(monsterId)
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

System.register("chunks:///_virtual/flow.ts", ['cc', './boot.ts', './i18n.ts', './run.ts', './blacksmith-page.ts', './charsheet-page.ts', './create-page.ts', './fight-page.ts', './config.ts', './gate-page.ts', './home-page.ts', './inventory-page.ts', './merchant-page.ts', './result-model.ts', './result-page.ts', './run-page.ts', './run-model.ts', './town-page.ts', './tutorial-page.ts', './tutorial-model.ts', './save-slot.ts', './tutorial-seen.ts'], function (exports) {
  var cclegacy, showPage, t, startRun, leaveRun, giveUpRun, drinkPotion, nextDuel, duelFightOptions, winDuel, loseDuel, BlacksmithPage, CharSheetPage, CreatePage, FightPage, FIGHT_MONSTERS, GatePage, HomePage, InventoryPage, MerchantPage, saveFailedText, ResultPage, RunPage, duelFightTexts, TownPage, TutorialPage, firstSkillToLearn, loadCharacter, saveCharacter, tutorialSeen, markTutorialSeen;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      showPage = module.showPage;
    }, function (module) {
      t = module.t;
    }, function (module) {
      startRun = module.startRun;
      leaveRun = module.leaveRun;
      giveUpRun = module.giveUpRun;
      drinkPotion = module.drinkPotion;
      nextDuel = module.nextDuel;
      duelFightOptions = module.duelFightOptions;
      winDuel = module.winDuel;
      loseDuel = module.loseDuel;
    }, function (module) {
      BlacksmithPage = module.BlacksmithPage;
    }, function (module) {
      CharSheetPage = module.CharSheetPage;
    }, function (module) {
      CreatePage = module.CreatePage;
    }, function (module) {
      FightPage = module.FightPage;
    }, function (module) {
      FIGHT_MONSTERS = module.FIGHT_MONSTERS;
    }, function (module) {
      GatePage = module.GatePage;
    }, function (module) {
      HomePage = module.HomePage;
    }, function (module) {
      InventoryPage = module.InventoryPage;
    }, function (module) {
      MerchantPage = module.MerchantPage;
    }, function (module) {
      saveFailedText = module.saveFailedText;
    }, function (module) {
      ResultPage = module.ResultPage;
    }, function (module) {
      RunPage = module.RunPage;
    }, function (module) {
      duelFightTexts = module.duelFightTexts;
    }, function (module) {
      TownPage = module.TownPage;
    }, function (module) {
      TutorialPage = module.TutorialPage;
    }, function (module) {
      firstSkillToLearn = module.firstSkillToLearn;
    }, function (module) {
      loadCharacter = module.loadCharacter;
      saveCharacter = module.saveCharacter;
    }, function (module) {
      tutorialSeen = module.tutorialSeen;
      markTutorialSeen = module.markTutorialSeen;
    }],
    execute: function () {
      cclegacy._RF.push({}, "4a50dpRpANIb5ph+IInnHwW", "flow", undefined);
      var character = null;
      /** Shown on the next page when the last save failed. */
      var saveNotice = '';
      /** Runs lost in a row (for the result page's tip); kept while the game is open, not saved. */
      var deathsInRow = 0;
      /** The tutorial was offered in this session (so a device that cannot save does not show it every time). */
      var tutorialOffered = false;
      /** The duel just won, shown on the run page until the next duel (not saved: after a reload the run page shows none). */
      var lastDuel = null;
      /** The checkpoint the gate showed last. */
      var gateFloor;
      /** The first-time tutorial just ended: the next duel shows the controls hint at its start (once; not saved). */
      var hintNextDuel = false;
      function save(c) {
        character = c;
        var ok = saveCharacter(c);
        saveNotice = ok ? '' : saveFailedText();
        return ok;
      }

      /** A seed for a new run (page side: the core never draws its own randomness). */
      function runSeed() {
        return Math.floor(Math.random() * 0x7ffffffe) + 1 | 0;
      }
      var flow = exports('flow', {
        /** The home page with the save on this device (if any) loaded as the character in play. */homePage: function homePage() {
          var loaded = loadCharacter();
          character = loaded.character;
          lastDuel = null;
          var note = loaded.source !== 'backup' ? '' : loaded.unreadable === 'newer' ? t('home.loadedBackupNewer') : t('home.loadedBackupDamaged');
          // A save that cannot be read at all: the page says what it found and New game asks first (save-slot.ts keeps
          // the unreadable text under its own key before the new character replaces it).
          return new HomePage(character, {
            continueGame: function continueGame() {
              return flow.continueGame();
            },
            newGame: function newGame() {
              return flow.create();
            },
            howToPlay: function howToPlay() {
              return flow.tutorial(function () {
                return flow.home();
              }, 'home');
            },
            languageChanged: function languageChanged() {
              return flow.home();
            }
          }, note, loaded.source === 'none' ? loaded.unreadable : null);
        },
        home: function home() {
          showPage(flow.homePage());
        },
        /** Continue: back into the run in progress, else the town. */continueGame: function continueGame() {
          if (character && character.run) flow.run();else flow.town();
        },
        create: function create() {
          showPage(new CreatePage({
            created: function created(c) {
              save(c);
              deathsInRow = 0;
              flow.town();
            },
            back: function back() {
              return flow.home();
            }
          }));
        },
        town: function town() {
          if (!character) return flow.home();
          if (character.run) return flow.run();
          // A new character's first arrival in town: the tutorial first (once per device; Skip is always there).
          if (!tutorialOffered && character.highestFloorCleared === 0 && !tutorialSeen()) return flow.tutorial(function () {
            hintNextDuel = true;
            flow.town();
          }, 'town');
          showPage(new TownPage(character, {
            gate: function gate() {
              return flow.gate();
            },
            inventory: function inventory() {
              return flow.inventory();
            },
            blacksmith: function blacksmith() {
              return flow.blacksmith();
            },
            merchant: function merchant() {
              return flow.merchant();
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
        /** Old name kept for debug scripts: the hub is the town now. */hub: function hub() {
          flow.town();
        },
        gate: function gate(floor) {
          if (!character) return flow.home();
          if (character.run) return flow.run();
          if (floor !== undefined) gateFloor = floor;
          showPage(new GatePage(character, gateFloor, {
            enter: function enter(f) {
              return flow.enter(f);
            },
            back: function back() {
              return flow.town();
            }
          }, saveNotice));
        },
        /** Starts a run at a checkpoint floor. */enter: function enter(floor) {
          if (!character) return flow.home();
          var r = startRun(character, floor, runSeed());
          if (!r.ok) return flow.town();
          gateFloor = floor;
          lastDuel = null;
          save(r.value);
          flow.run();
        },
        /** The run page between duels. */run: function run() {
          if (!character) return flow.home();
          if (!character.run) return flow.town();
          showPage(new RunPage(character, lastDuel, {
            fight: function fight() {
              return flow.duel();
            },
            potion: function potion() {
              return flow.potion();
            },
            leave: function leave() {
              return flow.endRun(leaveRun(character));
            },
            giveUp: function giveUp() {
              return flow.endRun(giveUpRun(character));
            },
            character: function character() {
              return flow.sheet();
            }
          }, saveNotice));
        },
        potion: function potion() {
          if (!character) return flow.home();
          var r = drinkPotion(character);
          if (r.ok) save(r.value);
          flow.run();
        },
        /** The next duel of the run on the fight page, with the HP carried. */duel: function duel() {
          if (!character) return flow.home();
          var d = nextDuel(character);
          var fo = duelFightOptions(character);
          var texts = duelFightTexts(character);
          if (!d || !fo || !texts) return flow.run();
          var hint = hintNextDuel ? 'start' : 'none';
          hintNextDuel = false;
          showPage(new FightPage({
            monsterId: d.spec.monsterId,
            fight: fo,
            // A reward fight: the run's duel seed (replayable; the loot already comes from it), only comfort tune values.
            seed: d.spec.seed,
            rewardFight: true,
            hint: hint,
            title: texts.title,
            tags: texts.tags,
            onEnd: function onEnd(r) {
              return r.won ? flow.duelWon(r.fight.player.hp) : flow.duelLost();
            },
            leave: {
              label: t('fight.pause.giveUp'),
              note: t('fight.pause.giveUpNote'),
              action: function action() {
                return flow.duelLost();
              }
            }
          }));
        },
        /** A won duel; also the debug handle: karaya.duelWon(hp) wins the next duel without fighting it. */duelWon: function duelWon(hpLeft) {
          if (!character || !character.run) return flow.town();
          var r = winDuel(character, hpLeft === undefined ? character.run.hp : hpLeft);
          if (!r.ok) return flow.run();
          lastDuel = r.value;
          save(r.value.character);
          flow.run();
        },
        /** A lost duel ends the run; also the debug handle karaya.duelLost(). */duelLost: function duelLost() {
          if (!character || !character.run) return flow.town();
          flow.endRun(loseDuel(character));
        },
        endRun: function endRun(r) {
          if (!r.ok) return flow.run();
          lastDuel = null;
          deathsInRow = r.value.reason === 'left' ? 0 : deathsInRow + 1;
          var saved = save(r.value.character);
          showPage(new ResultPage(r.value, saved, {
            gate: function gate() {
              return flow.gate();
            },
            town: function town() {
              return flow.town();
            }
          }, deathsInRow));
        },
        sheet: function sheet() {
          if (!character) return flow.home();
          showPage(new CharSheetPage(character, {
            changed: function changed(c) {
              return save(c);
            },
            back: function back() {
              return flow.continueGame();
            }
          }, saveNotice));
        },
        inventory: function inventory() {
          if (!character) return flow.home();
          showPage(new InventoryPage(character, {
            changed: function changed(c) {
              return save(c);
            },
            back: function back() {
              return flow.town();
            }
          }, saveNotice));
        },
        blacksmith: function blacksmith() {
          if (!character) return flow.home();
          showPage(new BlacksmithPage(character, {
            changed: function changed(c) {
              return save(c);
            },
            back: function back() {
              return flow.town();
            }
          }, saveNotice));
        },
        merchant: function merchant() {
          if (!character) return flow.home();
          showPage(new MerchantPage(character, {
            changed: function changed(c) {
              return save(c);
            },
            back: function back() {
              return flow.town();
            }
          }, saveNotice));
        },
        /** The tutorial duel against the training dummy; `then` runs when it is finished or skipped; `returnsTo` picks
         * the end cover's words (the town on the first time, home from How to play). */
        tutorial: function tutorial(then, returnsTo) {
          if (returnsTo === void 0) {
            returnsTo = 'home';
          }
          tutorialOffered = true;
          showPage(new TutorialPage(firstSkillToLearn(character), {
            done: function done() {
              markTutorialSeen();
              then();
            }
          }, returnsTo));
        },
        /** The old pick-any-monster fight with today's standard fighter, no rewards, and Back to town. Every tune value
         * applies here; the controls hint is on the "?" button. */
        practice: function practice() {
          showPage(new FightPage({
            monsterId: FIGHT_MONSTERS[0],
            hint: 'button',
            onBack: function onBack() {
              return flow.town();
            },
            leave: {
              label: t('common.backToTown'),
              action: function action() {
                return flow.town();
              }
            }
          }));
        },
        /** Read-only view of the character in play (debug handle for browser checks). */
        get character() {
          return character;
        }
      });

      // Debug handle for the browser build (checks drive the loop from the console). Never read by game code.
      globalThis.karaya = flow;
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
       * and a late press is never judged earlier than it happened. The scaled frame time is what goes into the log, so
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

System.register("chunks:///_virtual/gate-model.ts", ['cc', './character2.ts', './run2.ts', './floors2.ts', './run.ts', './names.ts', './gate-text.ts'], function (exports) {
  var cclegacy, CHARACTER, RUN, zoneOf, checkpointFloors, zoneName, zoneDebuff, GATE_TEXT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CHARACTER = module.CHARACTER;
    }, function (module) {
      RUN = module.RUN;
    }, function (module) {
      zoneOf = module.zoneOf;
    }, function (module) {
      checkpointFloors = module.checkpointFloors;
    }, function (module) {
      zoneName = module.zoneName;
      zoneDebuff = module.zoneDebuff;
    }, function (module) {
      GATE_TEXT = module.GATE_TEXT;
    }],
    execute: function () {
      exports({
        gateFloor: gateFloor,
        gateView: gateView,
        stepGate: stepGate
      });
      cclegacy._RF.push({}, "a4d12u5+TpNT4tMStTVA3fm", "gate-model", undefined); // The Abyss gate without the engine: which checkpoint a run starts from, what the floors ahead hold and the run's
      /** The checkpoint shown: the asked one if open, else the deepest open one. */
      function gateFloor(c, asked) {
        var cps = checkpointFloors(c);
        return asked !== undefined && cps.includes(asked) ? asked : cps[cps.length - 1];
      }

      /** The checkpoint after pressing < (-1) or > (+1). */
      function stepGate(c, floor, delta) {
        var cps = checkpointFloors(c);
        var i = Math.max(0, cps.indexOf(gateFloor(c, floor)) + delta);
        return cps[Math.min(cps.length - 1, i)];
      }
      function gateView(c, asked) {
        var floor = gateFloor(c, asked);
        var cps = checkpointFloors(c);
        var i = cps.indexOf(floor);
        var z = zoneOf(floor);
        var to = Math.min(CHARACTER.floorCount, floor + RUN.checkpointEvery - 1);
        return {
          floor: floor,
          title: GATE_TEXT.title,
          startLine: GATE_TEXT.startAt(floor),
          zoneLine: GATE_TEXT.zone(zoneName(z.id), zoneDebuff(z.id)),
          floorsLine: GATE_TEXT.floors(floor, to, to),
          note: GATE_TEXT.checkpointNote,
          rules: GATE_TEXT.rules(Math.round(RUN.hpBackAfterWin * 100), Math.round(RUN.deathLossShare * 100)),
          potionLine: GATE_TEXT.potions(c.inventory.potions),
          canPrev: i > 0,
          canNext: i < cps.length - 1,
          enterLabel: GATE_TEXT.enter(floor),
          backLabel: GATE_TEXT.back
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gate-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './ui-page.ts', './gate-model.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, wrapText, UI, UiPage, gateView, stepGate;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      gateView = module.gateView;
      stepGate = module.stepGate;
    }],
    execute: function () {
      cclegacy._RF.push({}, "bd7d9nXv2BKt72QXvLrfJ6J", "gate-page", undefined); // The Abyss gate: pick the checkpoint floor to start from (< >), read the run's rules, enter or go back.
      var GatePage = exports('GatePage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(GatePage, _UiPage);
        function GatePage(c, floor, on, notice) {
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

        /** Debug handle for browser checks. */
        var _proto = GatePage.prototype;
        _proto.go = function go() {
          this.on.enter(gateView(this.c, this.floor).floor);
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = gateView(this.c, this.floor);
          this.floor = v.floor;
          this.label(v.title, 48, 0, 600, UI.gold);
          this.label(v.startLine, 34, 0, 500, UI.text);
          this.button(-310, 500, 90, 66, '<', function () {
            _this2.floor = stepGate(_this2.c, v.floor, -1);
            _this2.refresh();
          }, {
            enabled: v.canPrev
          });
          this.button(310, 500, 90, 66, '>', function () {
            _this2.floor = stepGate(_this2.c, v.floor, 1);
            _this2.refresh();
          }, {
            enabled: v.canNext
          });
          var y = 430;
          y = this.block(wrapText(v.zoneLine, 46), 22, y, UI.dim, 14);
          y = this.block(wrapText(v.floorsLine, 46), 22, y, UI.text, 14);
          y = this.block(wrapText(v.note, 50), 20, y, UI.dim, 26);
          for (var _iterator = _createForOfIteratorHelperLoose(v.rules), _step; !(_step = _iterator()).done;) {
            var r = _step.value;
            y = this.block(wrapText(r, 50), 22, y, UI.text, 16);
          }
          this.block(wrapText(v.potionLine, 50), 22, y - 6, UI.cyan, 0);
          this.button(0, -250, 500, 104, v.enterLabel, function () {
            return _this2.go();
          }, {
            primary: true
          });
          this.button(0, -380, 360, 80, v.backLabel, function () {
            return _this2.on.back();
          }, {
            size: 26
          });
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -480, UI.red);
        };
        _createClass(GatePage, [{
          key: "view",
          get: function get() {
            return gateView(this.c, this.floor);
          }
        }]);
        return GatePage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gate-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t, tn;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
      tn = module.tn;
    }],
    execute: function () {
      cclegacy._RF.push({}, "798b2kVxNBPFIpFQ9K5E331", "gate-text", undefined);
      var GATE_TEXT = exports('GATE_TEXT', {
        get title() {
          return t('gate.title');
        },
        startAt: function startAt(floor) {
          return t('gate.startAt', {
            floor: floor
          });
        },
        get checkpointNote() {
          return t('gate.checkpointNote');
        },
        zone: function zone(name, debuff) {
          return t('gate.zone', {
            name: name,
            debuff: debuff
          });
        },
        floors: function floors(from, to, boss) {
          return t('gate.floors', {
            from: from,
            to: to,
            boss: boss
          });
        },
        rules: function rules(hpBackPct, lossPct) {
          return [t('gate.ruleHp', {
            pct: hpBackPct
          }), t('gate.ruleBank'), t('gate.ruleDeath', {
            pct: lossPct
          })];
        },
        potions: function potions(n) {
          return n > 0 ? tn('gate.potions', n) : t('gate.noPotions');
        },
        enter: function enter(floor) {
          return t('gate.enter', {
            floor: floor
          });
        },
        get back() {
          return t('common.backToTown');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gear-text.ts", ['cc', './i18n.ts', './names.ts'], function (exports) {
  var cclegacy, t, slotName;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }, function (module) {
      slotName = module.slotName;
    }],
    execute: function () {
      cclegacy._RF.push({}, "7e73dn1vApDy73ItEFKBhgp", "gear-text", undefined);
      var GEAR_TEXT = exports('GEAR_TEXT', {
        slot: function slot(_slot) {
          return slotName(_slot);
        },
        get empty() {
          return t('gear.empty');
        },
        itemLevel: function itemLevel(level) {
          return t('gear.itemLevel', {
            level: level
          });
        },
        /** "Rare · item level 4" */
        rarityLine: function rarityLine(rarity, level) {
          return t('gear.rarityLine', {
            rarity: rarity,
            level: level
          });
        },
        /** The fight numbers a page shows (labels of gear-view.ts fightNumbers): maxHp, maxStamina, slash, stab, skill,
         * crit, armor, regen, dodge. */
        number: function number(key) {
          return t('gear.number.' + key);
        },
        /** "Max HP 120 -> 135 (+15)" */
        change: function change(label, before, after, diff) {
          return t('gear.change', {
            label: label,
            before: before,
            after: after,
            diff: diff
          });
        },
        get noChange() {
          return t('gear.noChange');
        },
        get wornNow() {
          return t('gear.wornNow');
        },
        get inBag() {
          return t('gear.inBag');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gear-view.ts", ['cc', './character.ts', './gear.ts', './i18n.ts', './names.ts', './gear-text.ts'], function (exports) {
  var cclegacy, toFightOptions, pieceName, pieceStats, statText, t, rarityName, GEAR_TEXT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      toFightOptions = module.toFightOptions;
    }, function (module) {
      pieceName = module.pieceName;
      pieceStats = module.pieceStats;
      statText = module.statText;
    }, function (module) {
      t = module.t;
    }, function (module) {
      rarityName = module.rarityName;
    }, function (module) {
      GEAR_TEXT = module.GEAR_TEXT;
    }],
    execute: function () {
      exports({
        fightNumbers: fightNumbers,
        numberChanges: numberChanges,
        pageOf: pageOf,
        pieceShort: pieceShort,
        pieceView: pieceView
      });
      cclegacy._RF.push({}, "e7e9evxGgZM1Z/Uz8jfxMuj", "gear-view", undefined);
      function pieceView(p) {
        return {
          name: pieceName(p),
          rarity: p.rarity,
          rarityLine: GEAR_TEXT.rarityLine(rarityName(p.rarity), p.level),
          lines: pieceStats(p).map(function (l) {
            return statText(l.stat, l.value);
          })
        };
      }

      /** "Rare Rusty Sword +2" in one line (lists). */
      function pieceShort(p) {
        return t('gear.short', {
          rarity: rarityName(p.rarity),
          name: pieceName(p)
        });
      }
      var pctText = function pctText(x, sign) {
        if (sign === void 0) {
          sign = true;
        }
        var v = Math.round(x * 1000) / 10;
        return (sign && v >= 0 ? '+' : '') + v + '%';
      };

      /** The fight numbers of a character (stats, race, gear): what the sheet and the compare lines show. */
      function fightNumbers(c) {
        var o = toFightOptions(c);
        var n = function n(key, value, text) {
          return {
            key: key,
            label: GEAR_TEXT.number(key),
            value: value,
            text: text
          };
        };
        return [n('maxHp', o.maxHp, String(o.maxHp)), n('maxStamina', o.maxStamina, String(o.maxStamina)), n('slash', o.slashDamageScale, pctText(o.slashDamageScale - 1)), n('stab', o.stabDamageScale, pctText(o.stabDamageScale - 1)), n('skill', o.skillDamageScale, pctText(o.skillDamageScale - 1)), n('crit', o.critChanceBonus, pctText(o.critChanceBonus)), n('armor', o.damageTakenScale, pctText(o.damageTakenScale, false)), n('regen', o.staminaRegenScale, pctText(o.staminaRegenScale - 1)), n('dodge', o.dodgeScale, pctText(o.dodgeScale - 1))];
      }

      /** The fight numbers that differ between two characters, as "Max HP 120 -> 135 (+15)" lines. */
      function numberChanges(before, after) {
        var a = fightNumbers(before);
        var b = fightNumbers(after);
        var out = [];
        for (var i = 0; i < a.length; i++) {
          if (Math.abs(a[i].value - b[i].value) < 1e-9) continue;
          var d = b[i].value - a[i].value;
          var diff = a[i].key === 'maxHp' || a[i].key === 'maxStamina' ? (d > 0 ? '+' : '') + Math.round(d) : pctText(d);
          out.push(GEAR_TEXT.change(a[i].label, a[i].text, b[i].text, diff));
        }
        return out;
      }

      /** Text colour of a rarity (r, g, b): grey, blue, purple, orange, red. */
      var RARITY_RGB = exports('RARITY_RGB', {
        common: [200, 200, 210],
        rare: [90, 160, 255],
        epic: [190, 110, 255],
        legendary: [255, 165, 60],
        abyssal: [255, 70, 90]
      });

      /** One page of a list: the items on page `page` (0-based, clamped) and how many pages there are. */
      function pageOf(items, page, perPage) {
        var pages = Math.max(1, Math.ceil(items.length / perPage));
        var p = Math.max(0, Math.min(pages - 1, Math.floor(Number.isFinite(page) ? page : 0)));
        return {
          items: items.slice(p * perPage, p * perPage + perPage),
          page: p,
          pages: pages
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gear.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './gear2.ts', './i18n.ts', './names.ts', './rng.ts'], function (exports) {
  var _extends, _createForOfIteratorHelperLoose, cclegacy, SLOTS, RARITIES, GEAR, GEAR_STATS, SLOT_IDS, MERCHANT, RARITY_IDS, GEAR_STAT_IDS, t, itemName, gearStatName, nextInt, nextRandom;
  return {
    setters: [function (module) {
      _extends = module.extends;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      SLOTS = module.SLOTS;
      RARITIES = module.RARITIES;
      GEAR = module.GEAR;
      GEAR_STATS = module.GEAR_STATS;
      SLOT_IDS = module.SLOT_IDS;
      MERCHANT = module.MERCHANT;
      RARITY_IDS = module.RARITY_IDS;
      GEAR_STAT_IDS = module.GEAR_STAT_IDS;
    }, function (module) {
      t = module.t;
    }, function (module) {
      itemName = module.itemName;
      gearStatName = module.gearStatName;
    }, function (module) {
      nextInt = module.nextInt;
      nextRandom = module.nextRandom;
    }],
    execute: function () {
      exports({
        allPieces: allPieces,
        copyInventory: copyInventory,
        copyPiece: copyPiece,
        emptyInventory: emptyInventory,
        findPiece: findPiece,
        gearFightBonuses: gearFightBonuses,
        gearTotals: gearTotals,
        merchantPrice: merchantPrice,
        merchantStock: merchantStock,
        pieceName: pieceName,
        pieceStats: pieceStats,
        readInventory: readInventory,
        readPiece: readPiece,
        rollDrop: rollDrop,
        rollOre: rollOre,
        rollPiece: rollPiece,
        rollRarity: rollRarity,
        sellPrice: sellPrice,
        statText: statText,
        upgradeCost: upgradeCost,
        zeroTotals: zeroTotals
      });
      cclegacy._RF.push({}, "390c3XgpUpERJgc7apKhUaq", "gear", undefined);

      /** A piece before it has an id (a drop, a merchant offer). */

      var MAX_ORE = exports('MAX_ORE', 999999);
      function emptyInventory() {
        return {
          equipped: {
            weapon: null,
            armor: null,
            helmet: null,
            gloves: null,
            boots: null,
            ring: null
          },
          bag: [],
          nextId: 1,
          ore: 0,
          potions: 0
        };
      }
      function copyPiece(p) {
        return _extends({}, p, {
          extras: p.extras.map(function (e) {
            return _extends({}, e);
          })
        });
      }
      function copyInventory(inv) {
        var equipped = {};
        for (var _iterator = _createForOfIteratorHelperLoose(SLOT_IDS), _step; !(_step = _iterator()).done;) {
          var s = _step.value;
          equipped[s] = inv.equipped[s] ? copyPiece(inv.equipped[s]) : null;
        }
        return {
          equipped: equipped,
          bag: inv.bag.map(copyPiece),
          nextId: inv.nextId,
          ore: inv.ore,
          potions: inv.potions
        };
      }

      // ---- what a piece gives ----

      /** Prices and stats grow with item level: 1 + (level - 1) x growth. */
      function levelFactor(level, growth) {
        return 1 + (Math.max(1, level) - 1) * growth;
      }
      function roundStat(stat, v) {
        return GEAR_STATS[stat].percent ? Math.round(v * 10) / 10 : Math.round(v);
      }

      /** The full value of `stat` as a main line on a piece of this rarity, level and upgrade (not rounded). */
      function mainValue(stat, rarity, level, upgrade) {
        var d = GEAR_STATS[stat];
        return d.unit * levelFactor(level, d.perLevel) * RARITIES[rarity].power * (1 + upgrade * GEAR.upgradeStep);
      }

      /** The piece's lines: the slot's main stat first, then the extras. */
      function pieceStats(p) {
        var main = SLOTS[p.slot].main;
        var out = [{
          stat: main,
          value: roundStat(main, mainValue(main, p.rarity, p.level, p.upgrade)),
          main: true
        }];
        for (var _iterator2 = _createForOfIteratorHelperLoose(p.extras), _step2; !(_step2 = _iterator2()).done;) {
          var e = _step2.value;
          var share = GEAR.extraShare * (GEAR.extraRollMin + (1 - GEAR.extraRollMin) * (e.roll / 100));
          out.push({
            stat: e.stat,
            value: roundStat(e.stat, mainValue(e.stat, p.rarity, p.level, p.upgrade) * share),
            main: false
          });
        }
        return out;
      }

      /** "Rusty Sword +2" (the rarity is shown apart, in its colour). */
      function pieceName(p) {
        return itemName(p.slot, p.level, p.upgrade);
      }

      /** "+12 Max HP", "+5.5% Slash damage". */
      function statText(stat, value) {
        var d = GEAR_STATS[stat];
        return t(d.percent ? 'gear.statPct' : 'gear.statFlat', {
          value: (value >= 0 ? '+' : '') + value,
          stat: gearStatName(stat)
        });
      }
      function zeroTotals() {
        var t = {};
        for (var _iterator3 = _createForOfIteratorHelperLoose(GEAR_STAT_IDS), _step3; !(_step3 = _iterator3()).done;) {
          var s = _step3.value;
          t[s] = 0;
        }
        return t;
      }

      /** Every worn piece's lines added up, each stat at most its cap. */
      function gearTotals(equipped) {
        var t = zeroTotals();
        for (var _iterator4 = _createForOfIteratorHelperLoose(SLOT_IDS), _step4; !(_step4 = _iterator4()).done;) {
          var s = _step4.value;
          var p = equipped[s];
          if (!p) continue;
          for (var _iterator6 = _createForOfIteratorHelperLoose(pieceStats(p)), _step6; !(_step6 = _iterator6()).done;) {
            var l = _step6.value;
            t[l.stat] += l.value;
          }
        }
        for (var _iterator5 = _createForOfIteratorHelperLoose(GEAR_STAT_IDS), _step5; !(_step5 = _iterator5()).done;) {
          var _s = _step5.value;
          t[_s] = Math.min(GEAR_STATS[_s].cap, roundStat(_s, t[_s]));
        }
        return t;
      }

      /** What worn gear changes in a fight (character.ts toFightOptions adds these to the stats and the race). */

      function gearFightBonuses(totals, armorScale) {
        if (armorScale === void 0) {
          armorScale = 1;
        }
        var armor = Math.min(GEAR_STATS.armor.cap, totals.armor * armorScale);
        return {
          maxHpAdd: totals.hp,
          maxStaminaAdd: totals.stamina,
          slashAdd: totals.slash / 100,
          stabAdd: totals.stab / 100,
          skillAdd: totals.skill / 100,
          critAdd: totals.crit / 100,
          damageTakenScale: 1 - armor / 100,
          staminaRegenScale: 1 + totals.regen / 100,
          dodgeScale: 1 + totals.dodge / 100
        };
      }

      // ---- prices ----

      function sellPrice(p) {
        return Math.max(1, Math.round(GEAR.sellBase * levelFactor(p.level, GEAR.priceLevelGrowth) * RARITIES[p.rarity].sellMult * (1 + GEAR.sellPerUpgrade * p.upgrade)));
      }

      /** Blacksmith price of the next +1, or null at the top. */
      function upgradeCost(p) {
        if (p.upgrade >= GEAR.maxUpgrade) return null;
        var n = p.upgrade + 1;
        var r = RARITIES[p.rarity];
        return {
          gold: Math.round(GEAR.upgradeGoldBase * n * levelFactor(p.level, GEAR.priceLevelGrowth) * r.costMult),
          ore: GEAR.upgradeOrePerStep * n * r.oreMult
        };
      }

      /** The merchant's basic gear: one Common piece per slot at this item level (no extras, so nothing is random). */
      function merchantStock(level) {
        var lvl = clampLevel(level);
        return SLOT_IDS.map(function (slot) {
          return {
            slot: slot,
            rarity: 'common',
            level: lvl,
            upgrade: 0,
            extras: []
          };
        });
      }
      function merchantPrice(p) {
        return sellPrice(p) * MERCHANT.gearPriceMult;
      }
      function clampLevel(level) {
        return Math.max(1, Math.min(GEAR.maxItemLevel, Math.floor(Number.isFinite(level) ? level : 1)));
      }

      // ---- drops ----

      /** A random piece of this rarity and item level: any slot, its extras drawn from the slot's list. */
      function rollPiece(rng, rarity, level, slot) {
        var s = slot || SLOT_IDS[nextInt(rng, 0, SLOT_IDS.length - 1)];
        var pool = SLOTS[s].extras.slice();
        var extras = [];
        var n = Math.min(RARITIES[rarity].extraLines, pool.length);
        for (var i = 0; i < n; i++) {
          var _k = nextInt(rng, 0, pool.length - 1);
          extras.push({
            stat: pool[_k],
            roll: nextInt(rng, 0, 100)
          });
          pool.splice(_k, 1);
        }
        return {
          slot: s,
          rarity: rarity,
          level: clampLevel(level),
          upgrade: 0,
          extras: extras
        };
      }

      /** The rarity of a drop on this floor: weights from data, non-common ones growing with depth. */
      function rollRarity(rng, floor) {
        var grow = 1 + (Math.max(1, floor) - 1) * GEAR.depthRareGrowth;
        var w = RARITY_IDS.map(function (r) {
          return RARITIES[r].weight * (r === 'common' ? 1 : grow);
        });
        var x = nextRandom(rng) * w.reduce(function (a, b) {
          return a + b;
        }, 0);
        for (var i = 0; i < w.length; i++) {
          x -= w[i];
          if (x < 0) return RARITY_IDS[i];
        }
        return RARITY_IDS[RARITY_IDS.length - 1];
      }
      function rarityAtLeast(r, min) {
        return RARITY_IDS.indexOf(r) >= RARITY_IDS.indexOf(min) ? r : min;
      }
      function bump(r, steps) {
        return RARITY_IDS[Math.min(RARITY_IDS.length - 1, RARITY_IDS.indexOf(r) + steps)];
      }

      /** The piece a won duel drops, or null. Bosses always drop (higher rarity); `findScale` is the race's (Dwarf). */
      function rollDrop(rng, floor, kind, findScale) {
        if (findScale === void 0) {
          findScale = 1;
        }
        if (kind === 'normal' && !(nextRandom(rng) < GEAR.dropChance * findScale)) return null;
        var rarity = rollRarity(rng, floor);
        if (kind !== 'normal') rarity = bump(rarity, GEAR.bossRarityBump);
        if (kind === 'zoneBoss') rarity = rarityAtLeast(rarity, GEAR.zoneBossMinRarity);
        return rollPiece(rng, rarity, floor);
      }

      /** Ore from a won duel: base + 1 per GEAR.oreFloorsPerExtra floors, x3 for a boss, x the race's find scale
       * (the fraction rounds up by chance, so a Dwarf's +20% shows on average). */
      function rollOre(rng, floor, kind, findScale) {
        if (findScale === void 0) {
          findScale = 1;
        }
        var base = (GEAR.oreBase + Math.floor(Math.max(1, floor) / GEAR.oreFloorsPerExtra)) * (kind === 'normal' ? 1 : GEAR.bossOreMult);
        var x = base * findScale;
        var whole = Math.floor(x);
        return whole + (nextRandom(rng) < x - whole ? 1 : 0);
      }

      // ---- reading a stored inventory (never throws; drops or clamps what is wrong) ----

      function isObj(v) {
        return typeof v === 'object' && v !== null && !Array.isArray(v);
      }
      function finite(v) {
        return typeof v === 'number' && Number.isFinite(v) ? v : null;
      }
      function clampI(n, min, max) {
        var i = Math.floor(n);
        return i < min ? min : i > max ? max : i;
      }

      /** A legal piece from stored data, or null when it cannot be one. Numbers are clamped; extras that are not
       * allowed for the slot, repeated or beyond the rarity's count are dropped; missing extras stay missing. */
      function readPiece(d) {
        if (!isObj(d)) return null;
        var id = finite(d.id);
        if (id === null || id < 1 || id > 1e9) return null;
        if (typeof d.slot !== 'string' || !SLOT_IDS.includes(d.slot)) return null;
        if (typeof d.rarity !== 'string' || !RARITY_IDS.includes(d.rarity)) return null;
        var level = finite(d.level);
        var upgrade = finite(d.upgrade);
        if (level === null || upgrade === null) return null;
        var slot = d.slot;
        var rarity = d.rarity;
        var extras = [];
        if (Array.isArray(d.extras)) {
          var _loop = function _loop() {
              var e = _step7.value;
              if (extras.length >= RARITIES[rarity].extraLines) return 0; // break
              if (!isObj(e) || typeof e.stat !== 'string') return 1; // continue
              var stat = e.stat;
              if (!SLOTS[slot].extras.includes(stat) || extras.some(function (x) {
                return x.stat === stat;
              })) return 1; // continue
              var roll = finite(e.roll);
              if (roll === null) return 1; // continue
              extras.push({
                stat: stat,
                roll: clampI(roll, 0, 100)
              });
            },
            _ret;
          for (var _iterator7 = _createForOfIteratorHelperLoose(d.extras), _step7; !(_step7 = _iterator7()).done;) {
            _ret = _loop();
            if (_ret === 0) break;
            if (_ret === 1) continue;
          }
        }
        return {
          id: Math.floor(id),
          slot: slot,
          rarity: rarity,
          level: clampI(level, 1, GEAR.maxItemLevel),
          upgrade: clampI(upgrade, 0, GEAR.maxUpgrade),
          extras: extras
        };
      }

      /** A legal inventory from stored data: bad pieces dropped, a piece in the wrong slot moved to the bag,
       * repeated ids dropped, the bag cut to its size, counts clamped, nextId above every id. Never fails. */
      function readInventory(d) {
        var inv = emptyInventory();
        if (!isObj(d)) return inv;
        var seen = new Set();
        var take = function take(raw) {
          var p = readPiece(raw);
          if (!p || seen.has(p.id)) return null;
          seen.add(p.id);
          return p;
        };
        var toBag = [];
        if (isObj(d.equipped)) {
          for (var _iterator8 = _createForOfIteratorHelperLoose(SLOT_IDS), _step8; !(_step8 = _iterator8()).done;) {
            var s = _step8.value;
            var p = take(d.equipped[s]);
            if (!p) continue;
            if (p.slot === s) inv.equipped[s] = p;else toBag.push(p);
          }
        }
        if (Array.isArray(d.bag)) {
          for (var _iterator9 = _createForOfIteratorHelperLoose(d.bag.slice(0, GEAR.bagSize * 4)), _step9; !(_step9 = _iterator9()).done;) {
            var raw = _step9.value;
            var _p = take(raw);
            if (_p) toBag.push(_p);
          }
        }
        inv.bag = toBag.slice(0, GEAR.bagSize);
        var maxId = 0;
        for (var _i = 0, _allPieces = allPieces(inv); _i < _allPieces.length; _i++) {
          var _p2 = _allPieces[_i];
          maxId = Math.max(maxId, _p2.id);
        }
        var nextId = finite(d.nextId);
        inv.nextId = Math.max(maxId + 1, nextId === null ? 1 : clampI(nextId, 1, 2e9));
        var ore = finite(d.ore);
        inv.ore = ore === null ? 0 : clampI(ore, 0, MAX_ORE);
        var potions = finite(d.potions);
        inv.potions = potions === null ? 0 : clampI(potions, 0, MERCHANT.potionMax);
        return inv;
      }

      /** Worn pieces then the bag. */
      function allPieces(inv) {
        var out = [];
        for (var _iterator10 = _createForOfIteratorHelperLoose(SLOT_IDS), _step10; !(_step10 = _iterator10()).done;) {
          var s = _step10.value;
          if (inv.equipped[s]) out.push(inv.equipped[s]);
        }
        return out.concat(inv.bag);
      }
      function findPiece(inv, id) {
        for (var _iterator11 = _createForOfIteratorHelperLoose(SLOT_IDS), _step11; !(_step11 = _iterator11()).done;) {
          var s = _step11.value;
          if (inv.equipped[s] && inv.equipped[s].id === id) return {
            piece: inv.equipped[s],
            where: s
          };
        }
        var p = inv.bag.find(function (x) {
          return x.id === id;
        });
        return p ? {
          piece: p,
          where: 'bag'
        } : null;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/gear2.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "8b62d8mK05BHLQaNQlsru/P", "gear", undefined); // Gear numbers: slots, rarities, what a piece gives, drops, the blacksmith, the merchant. "outline" = Eric's
      // Karaya outline v0.2 (section 5: the six slots, the five rarities, "upgrade: materials from the Abyss + gold at
      // the Karaya blacksmith"; 4.3: "rare drop chance rises with depth"; 7: blacksmith, merchant "buy potions").
      // EVERY number below is an agent's guess (games/karaya/docs/guesses.md, section 十五) and only a starting value.
      // See games/karaya/docs/components/gear/USE.md.
      /** outline 5: weapon, armor, helmet, gloves, boots, ring (this order on every page). */
      var SLOT_IDS = exports('SLOT_IDS', ['weapon', 'armor', 'helmet', 'gloves', 'boots', 'ring']);
      /** outline 5: Common -> Rare -> Epic -> Legendary -> Abyssal. */
      var RARITY_IDS = exports('RARITY_IDS', ['common', 'rare', 'epic', 'legendary', 'abyssal']);
      var GEAR_STAT_IDS = exports('GEAR_STAT_IDS', ['hp', 'stamina', 'slash', 'stab', 'skill', 'crit', 'armor', 'regen', 'dodge']);

      /** Rarity names, stat names, slot names, the slot's item word and the material words are texts by id:
       * gear.rarity.<id>, gear.stat.<id>, gear.slot.<slot>, gear.item.<slot>, gear.material.<zone index 0..9>
       * (core/data/text-en.ts, text-zh.ts; core/names.ts). */

      var RARITIES = exports('RARITIES', {
        common: {
          power: 1,
          extraLines: 0,
          weight: 70,
          sellMult: 1,
          costMult: 1,
          oreMult: 1
        },
        rare: {
          power: 1.5,
          extraLines: 1,
          weight: 24,
          sellMult: 3,
          costMult: 1.5,
          oreMult: 1
        },
        epic: {
          power: 2.2,
          extraLines: 2,
          weight: 5,
          sellMult: 8,
          costMult: 2.5,
          oreMult: 2
        },
        legendary: {
          power: 3.2,
          extraLines: 3,
          weight: 0.9,
          sellMult: 20,
          costMult: 4,
          oreMult: 3
        },
        abyssal: {
          power: 4.5,
          extraLines: 3,
          weight: 0.1,
          sellMult: 50,
          costMult: 6,
          oreMult: 4
        }
      });
      /** What each stat does in a fight is in core/gear.ts gearFightBonuses. */
      var GEAR_STATS = exports('GEAR_STATS', {
        hp: {
          percent: false,
          unit: 10,
          perLevel: 0.05,
          cap: 100000
        },
        stamina: {
          percent: false,
          unit: 6,
          perLevel: 0.02,
          cap: 300
        },
        slash: {
          percent: true,
          unit: 5,
          perLevel: 0.02,
          cap: 200
        },
        stab: {
          percent: true,
          unit: 5,
          perLevel: 0.02,
          cap: 200
        },
        skill: {
          percent: true,
          unit: 5,
          perLevel: 0.02,
          cap: 200
        },
        crit: {
          percent: true,
          unit: 2,
          perLevel: 0.01,
          cap: 40
        },
        armor: {
          percent: true,
          unit: 3,
          perLevel: 0.015,
          cap: 60
        },
        regen: {
          percent: true,
          unit: 6,
          perLevel: 0.01,
          cap: 150
        },
        dodge: {
          percent: true,
          unit: 5,
          perLevel: 0.01,
          cap: 40
        }
      });
      var SLOTS = exports('SLOTS', {
        weapon: {
          main: 'slash',
          extras: ['stab', 'crit', 'skill']
        },
        armor: {
          main: 'armor',
          extras: ['hp', 'regen', 'stamina']
        },
        helmet: {
          main: 'hp',
          extras: ['armor', 'skill', 'stamina']
        },
        gloves: {
          main: 'stab',
          extras: ['crit', 'slash', 'stamina']
        },
        boots: {
          main: 'dodge',
          extras: ['stamina', 'regen', 'hp']
        },
        ring: {
          main: 'crit',
          extras: ['skill', 'regen', 'hp', 'slash']
        }
      });

      /** The word before the slot's item word by item level: one per zone of 25 floors (outline 4.2's zones); the
       * words are texts gear.material.0 .. gear.material.<MATERIAL_COUNT - 1>. */
      var MATERIAL_COUNT = exports('MATERIAL_COUNT', 10);
      var MATERIAL_FLOORS = exports('MATERIAL_FLOORS', 25);
      var GEAR = exports('GEAR', {
        /** Item level = the floor it dropped on (or the merchant's floor): 1..250. */
        maxItemLevel: 250,
        /** An extra line gives this share of a main stat of the same piece, x a roll between rollMin and 1. */
        extraShare: 0.5,
        extraRollMin: 0.6,
        /** Blacksmith: +0 .. +maxUpgrade; each + adds upgradeStep to every number on the piece (+10 = x2). */
        maxUpgrade: 10,
        upgradeStep: 0.1,
        /** Pieces kept in town (the bag; worn pieces do not count). */
        bagSize: 24,
        /** Pieces carried in one run; a drop beyond it is sold on the spot into the run's gold. */
        runLootMax: 12,
        /** A won normal duel drops a piece with this chance (x the race's find scale, Dwarf +20%). */
        dropChance: 0.25,
        /** A floor boss always drops, one rarity higher than rolled; a zone boss (25, 50, 75...) at least zoneBossMinRarity. */
        bossRarityBump: 1,
        zoneBossMinRarity: 'epic',
        /** outline 4.3 "rare drop chance rises with depth": every non-common weight x (1 + (floor - 1) x this). */
        depthRareGrowth: 0.03,
        /** Ore (the blacksmith's material) per won duel: base + 1 per oreFloorsPerExtra floors, x bossOreMult for a boss. */
        oreBase: 1,
        oreFloorsPerExtra: 25,
        bossOreMult: 3,
        /** Sell price = sellBase x item level factor x rarity sellMult x (1 + sellPerUpgrade x upgrade). */
        sellBase: 4,
        sellPerUpgrade: 0.5,
        /** Blacksmith, from +u to +u+1: gold = upgradeGoldBase x (u + 1) x item level factor x costMult; ore = upgradeOrePerStep x (u + 1) x oreMult. Always succeeds. */
        upgradeGoldBase: 15,
        upgradeOrePerStep: 2,
        /** Item level factor for prices: 1 + (level - 1) x this. */
        priceLevelGrowth: 0.05
      });

      /** The merchant (outline 7: "buy potions"; basic gear and selling loot are an agent's reading). */
      var MERCHANT = exports('MERCHANT', {
        /** Healing potion: drunk between duels of a run, heals this share of max HP. */
        potionHeal: 0.4,
        potionPrice: 30,
        /** Most potions carried. */
        potionMax: 5,
        /** Basic gear: one Common piece per slot at the item level of the deepest checkpoint; price = its sell price x this. */
        gearPriceMult: 5
      });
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

System.register("chunks:///_virtual/hint-model.ts", ['cc', './config.ts', './i18n.ts'], function (exports) {
  var cclegacy, FIGHT_LAYOUT, t;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      exports('hintAlpha', hintAlpha);
      cclegacy._RF.push({}, "d4af8x6w69Ekba9srKUcerQ", "hint-model", undefined);

      /** 'start' = from the start of the page's first fight; 'button' = on the "?" button only; 'none' = never. */

      var FIGHT_HINT = exports('FIGHT_HINT', {
        /** The four lines (text fight.hint in the game's language). */
        get text() {
          return t('fight.hint');
        },
        /** The "?" button, right under Pause (pause-menu.ts PAUSE_LAYOUT.button: x -305, y 548, 116 x 48). Agent's layout. */
        button: {
          x: -305,
          y: 490,
          w: 116,
          h: 48
        }
      });

      /** The hint's opacity 0..1, `shownMs` after it was opened: full for hintMs - hintFadeMs, then fading out. */
      function hintAlpha(shownMs) {
        if (shownMs < 0) return 0;
        return Math.max(0, Math.min(1, (FIGHT_LAYOUT.hintMs - shownMs) / FIGHT_LAYOUT.hintFadeMs));
      }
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
        isWide: isWide,
        textUnits: textUnits,
        textWidthUnits: textWidthUnits,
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

      /** True for a character about one em wide: Chinese, Japanese and Korean characters and full-width signs. */
      function isWide(ch) {
        var c = ch.codePointAt(0) || 0;
        return c >= 0x2e80 && c <= 0x9fff || c >= 0xac00 && c <= 0xd7af || c >= 0xf900 && c <= 0xfaff || c >= 0xfe30 && c <= 0xfe4f || c >= 0xff00 && c <= 0xff60 || c >= 0xffe0 && c <= 0xffe6 || c >= 0x20000;
      }

      /** Width of a line in Latin-letter units: a wide (CJK) character counts 2, anything else 1. Every "chars" limit
       * of the pages is in these units, so one limit fits English and Chinese (a CJK character is about one em, a
       * Latin letter about half of one). */
      function textUnits(line) {
        var n = 0;
        for (var _i = 0, _Array$from = Array.from(line); _i < _Array$from.length; _i++) {
          var ch = _Array$from[_i];
          n += isWide(ch) ? 2 : 1;
        }
        return n;
      }

      /** The widest line of a text, in textUnits. */
      function textWidthUnits(text) {
        return Math.max.apply(Math, [0].concat(text.split('\n').map(textUnits)));
      }

      /** Marks a line may not start with, and marks a line may not end with (Chinese line-breaking rules). */
      var NO_BREAK_BEFORE = '，。、：；！？）》」』”’…·%,.:;!?)';
      var NO_BREAK_AFTER = '（《「『“‘(';

      /** Pieces of a paragraph between the places a line may break: after a space between two Latin words, and
       * between two characters when one of them is wide (Chinese has no spaces), never before a closing mark nor after an opening one. */
      function breakPieces(par) {
        var cs = Array.from(par);
        var out = [];
        var cur = '';
        for (var i = 0; i < cs.length; i++) {
          var c = cs[i];
          var p = i > 0 ? cs[i - 1] : '';
          // A space next to a Chinese character ("第 10 层") glues a number to its word: no break there.
          var afterSpace = p === ' ' && c !== ' ' && !isWide(c) && !(i > 1 && isWide(cs[i - 2]));
          var betweenWide = c !== ' ' && p !== '' && p !== ' ' && (isWide(c) || isWide(p)) && NO_BREAK_BEFORE.indexOf(c) < 0 && NO_BREAK_AFTER.indexOf(p) < 0;
          if ((afterSpace || betweenWide) && cur) {
            out.push(cur);
            cur = '';
          }
          cur += c;
        }
        if (cur) out.push(cur);
        return out;
      }

      /** Wraps text into lines at most `max` units wide (textUnits; labels here have no width limit). Line breaks
       * already in the text are kept. A single piece wider than `max` stays on a line of its own. */
      function wrapText(text, max) {
        return text.split('\n').map(function (par) {
          var lines = [];
          var line = '';
          for (var _iterator = _createForOfIteratorHelperLoose(breakPieces(par)), _step; !(_step = _iterator()).done;) {
            var piece = _step.value;
            if (line && textUnits((line + piece).replace(/ +$/, '')) > max) {
              lines.push(line.replace(/ +$/, ''));
              line = piece.replace(/^ +/, '');
            } else line += piece;
          }
          if (line) lines.push(line.replace(/ +$/, ''));
          return lines.join('\n');
        }).join('\n');
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/home-model.ts", ['cc', './i18n.ts', './names.ts', './audio-settings.ts'], function (exports) {
  var cclegacy, t, raceName, volumeAtFraction;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }, function (module) {
      raceName = module.raceName;
    }, function (module) {
      volumeAtFraction = module.volumeAtFraction;
    }],
    execute: function () {
      exports({
        homeView: homeView,
        homeVolumeAt: homeVolumeAt,
        onNewGame: onNewGame
      });
      cclegacy._RF.push({}, "e336aqu2kFCXrizKAdgir16", "home-model", undefined); // The home page's choices without the engine. Tested by games/karaya/tests/pages.test.ts.
      /** What the home page says about a save it cannot read (review 2: it used to show only "New game"). */
      var HOME_UNREADABLE = exports('HOME_UNREADABLE', {
        get newer() {
          return t('home.unreadable.newer');
        },
        get damaged() {
          return t('home.unreadable.damaged');
        },
        get question() {
          return t('home.unreadable.question');
        }
      });

      /**
       * `saved` is the character on this device (null = none). `confirming` = the player pressed New game while a
       * save exists: the page asks before the save is replaced. `unreadable` = a save is there that this game cannot
       * read (platform/save-slot.ts loadCharacter); with no character loaded the page warns and New game asks first.
       */
      function homeView(saved, confirming, unreadable) {
        if (unreadable === void 0) {
          unreadable = null;
        }
        var saveLine = saved ? t('home.saveLine', {
          name: saved.name,
          race: raceName(saved.race),
          level: saved.level,
          floor: saved.highestFloorCleared
        }) : '';
        var warning = !saved && unreadable ? HOME_UNREADABLE[unreadable] : '';
        if (confirming && (saved || warning)) {
          return {
            saveLine: saveLine,
            warning: warning,
            question: saved ? t('home.replaceQuestion', {
              name: saved.name,
              level: saved.level
            }) : HOME_UNREADABLE.question,
            buttons: [{
              id: 'confirmNew',
              label: t('home.confirmNew')
            }, {
              id: 'cancelNew',
              label: saved ? t('home.keepIt') : t('home.wait')
            }]
          };
        }
        var buttons = [];
        if (saved) buttons.push({
          id: 'continue',
          label: t('home.continue')
        });
        buttons.push({
          id: 'new',
          label: t('home.new')
        });
        return {
          saveLine: saveLine,
          buttons: buttons,
          question: '',
          warning: warning
        };
      }

      /** What New game does: ask first if a save (readable or not) would be replaced. */
      function onNewGame(saved, unreadable) {
        if (unreadable === void 0) {
          unreadable = null;
        }
        return saved || unreadable ? 'confirm' : 'create';
      }

      /**
       * The sound switch and volume track under the main buttons (agent's layout; design pixels, centre origin).
       * The switch button turns sound on/off; the track sets the volume (tap or drag). Both are platform/audio.ts.
       */
      var HOME_SOUND = exports('HOME_SOUND', {
        buttonY: -290,
        buttonW: 420,
        buttonH: 76,
        trackY: -372,
        trackHalfW: 210,
        trackHitH: 60,
        knobRadius: 17
      });

      /** The language buttons (中文 / English, each written in its own language) under the notice line; the chosen one
       * is drawn selected (agent's layout). */
      var HOME_LANG = exports('HOME_LANG', {
        y: -505,
        w: 200,
        h: 64,
        gap: 24,
        font: 26
      });
      /** The buttons' words: each language's own name, never translated. */
      var LANG_LABELS = exports('LANG_LABELS', {
        zh: '中文',
        en: 'English'
      });
      var LANG_ORDER = exports('LANG_ORDER', ['zh', 'en']);

      /** The volume for a touch at x on the track, or null when (x, y) is not on it. */
      function homeVolumeAt(x, y) {
        var H = HOME_SOUND;
        if (Math.abs(y - H.trackY) > H.trackHitH / 2 || Math.abs(x) > H.trackHalfW + H.knobRadius) return null;
        return volumeAtFraction((x + H.trackHalfW) / (2 * H.trackHalfW));
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/home-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './i18n.ts', './lang.ts', './audio.ts', './audio-settings.ts', './ui-page.ts', './home-model.ts'], function (exports) {
  var _inheritsLoose, cclegacy, input, Input, t, language, chooseLanguage, preloadSounds, audioSettings, playSound, toggleMuted, setVolume, soundLabel, UI, rgba, UiPage, homeView, LANG_ORDER, LANG_LABELS, homeVolumeAt, onNewGame, HOME_SOUND, HOME_LANG;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
      input = module.input;
      Input = module.Input;
    }, function (module) {
      t = module.t;
      language = module.language;
    }, function (module) {
      chooseLanguage = module.chooseLanguage;
    }, function (module) {
      preloadSounds = module.preloadSounds;
      audioSettings = module.audioSettings;
      playSound = module.playSound;
      toggleMuted = module.toggleMuted;
      setVolume = module.setVolume;
    }, function (module) {
      soundLabel = module.soundLabel;
    }, function (module) {
      UI = module.UI;
      rgba = module.rgba;
      UiPage = module.UiPage;
    }, function (module) {
      homeView = module.homeView;
      LANG_ORDER = module.LANG_ORDER;
      LANG_LABELS = module.LANG_LABELS;
      homeVolumeAt = module.homeVolumeAt;
      onNewGame = module.onNewGame;
      HOME_SOUND = module.HOME_SOUND;
      HOME_LANG = module.HOME_LANG;
    }],
    execute: function () {
      cclegacy._RF.push({}, "1185bfX3HRK16zGIBrt9JwB", "home-page", undefined);
      /** "How to play" between the main buttons and the sound switch (agent's layout). */
      var HOW_TO_PLAY_Y = -195;
      var HomePage = exports('HomePage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(HomePage, _UiPage);
        /** `unreadable`: a save is on this device that this game cannot read (the page warns; New game asks first). */
        function HomePage(saved, on, notice, unreadable) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          if (unreadable === void 0) {
            unreadable = null;
          }
          _this = _UiPage.call(this) || this;
          _this.confirming = false;
          _this.soundButton = null;
          /** Fingers that went down on the volume track (they drag it). */
          _this.trackFingers = {};
          _this.saved = saved;
          _this.on = on;
          _this.notice = notice;
          _this.unreadable = unreadable;
          return _this;
        }
        var _proto = HomePage.prototype;
        _proto.enter = function enter(root) {
          preloadSounds();
          _UiPage.prototype.enter.call(this, root);
          input.on(Input.EventType.TOUCH_START, this.onTrackDown, this);
          input.on(Input.EventType.TOUCH_MOVE, this.onTrackMove, this);
          input.on(Input.EventType.TOUCH_END, this.onTrackUp, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.onTrackUp, this);
        };
        _proto.exit = function exit() {
          input.off(Input.EventType.TOUCH_START, this.onTrackDown, this);
          input.off(Input.EventType.TOUCH_MOVE, this.onTrackMove, this);
          input.off(Input.EventType.TOUCH_END, this.onTrackUp, this);
          input.off(Input.EventType.TOUCH_CANCEL, this.onTrackUp, this);
          _UiPage.prototype.exit.call(this);
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = homeView(this.saved, this.confirming, this.unreadable);
          this.label('KARAYA', 110, 0, 420, UI.gold);
          this.label(t('home.subtitle'), 32, 0, 320, UI.dim);
          if (v.saveLine) this.label(v.saveLine, 26, 0, 210, UI.text);
          if (v.warning) this.label(v.warning, 22, 0, v.question ? 235 : 200, UI.red);
          if (v.question) this.label(v.question, 28, 0, 110, UI.text);
          v.buttons.forEach(function (b, i) {
            var y = (v.question ? -60 : 40) - i * 130;
            _this2.button(0, y, 480, 104, b.label, function () {
              return _this2.press(b.id);
            }, {
              primary: i === 0
            });
          });
          // The tutorial (pages/tutorial) again, any time; not while asking about a new game.
          if (!v.question) this.button(0, HOW_TO_PLAY_Y, 420, 70, t('home.howToPlay'), function () {
            return _this2.on.howToPlay();
          }, {
            size: 28
          });
          var H = HOME_SOUND;
          this.soundButton = this.button(0, H.buttonY, H.buttonW, H.buttonH, soundLabel(audioSettings()), function () {
            return _this2.toggleSound();
          }, {
            size: 28
          });
          if (this.notice) this.label(this.notice, 22, 0, -420, UI.red);
          var L = HOME_LANG;
          LANG_ORDER.forEach(function (l, i) {
            var x = (i - (LANG_ORDER.length - 1) / 2) * (L.w + L.gap);
            _this2.button(x, L.y, L.w, L.h, LANG_LABELS[l], function () {
              return _this2.pickLanguage(l);
            }, {
              size: L.font,
              selected: language() === l
            });
          });
        };
        _proto.pickLanguage = function pickLanguage(l) {
          playSound('tap');
          if (l === language()) return;
          chooseLanguage(l);
          this.on.languageChanged();
        }

        /** The volume track under the sound button (dimmed while sound is off). */;
        _proto.drawExtra = function drawExtra(g) {
          var H = HOME_SOUND;
          var a = audioSettings();
          var x0 = -H.trackHalfW,
            w = 2 * H.trackHalfW;
          var kx = x0 + Math.max(0, Math.min(1, a.volume)) * w;
          g.fillColor = rgba(50, 50, 64);
          g.roundRect(x0, H.trackY - 5, w, 10, 5);
          g.fill();
          g.fillColor = a.muted ? UI.faint : rgba(90, 200, 170);
          if (kx > x0) {
            g.roundRect(x0, H.trackY - 5, kx - x0, 10, 5);
            g.fill();
          }
          g.fillColor = a.muted ? rgba(120, 120, 135) : rgba(200, 255, 240);
          g.strokeColor = rgba(20, 20, 30);
          g.lineWidth = 3;
          g.circle(kx, H.trackY, H.knobRadius);
          g.fill();
          g.stroke();
        };
        _proto.toggleSound = function toggleSound() {
          toggleMuted();
          playSound('tap');
          this.showSound();
        };
        _proto.showSound = function showSound() {
          if (this.soundButton) this.soundButton.label.string = soundLabel(audioSettings());
          this.redrawSoon();
        };
        _proto.touchPos = function touchPos(e) {
          var p = e.getUILocation();
          return {
            x: p.x - UI.halfW,
            y: p.y - UI.halfH
          };
        };
        _proto.onTrackDown = function onTrackDown(e) {
          if (this.news.isOpen) return;
          var p = this.touchPos(e);
          var v = homeVolumeAt(p.x, p.y);
          if (v === null) return;
          this.trackFingers[e.getID() || 0] = true;
          setVolume(v);
          this.showSound();
        };
        _proto.onTrackMove = function onTrackMove(e) {
          if (!this.trackFingers[e.getID() || 0]) return;
          var H = HOME_SOUND;
          var v = homeVolumeAt(Math.max(-H.trackHalfW, Math.min(H.trackHalfW, this.touchPos(e).x)), H.trackY);
          if (v !== null) setVolume(v);
          this.showSound();
        };
        _proto.onTrackUp = function onTrackUp(e) {
          var id = e.getID() || 0;
          if (!this.trackFingers[id]) return;
          delete this.trackFingers[id];
          playSound('tap'); // hear the new volume
        };

        _proto.press = function press(id) {
          playSound('tap');
          if (id === 'continue') this.on.continueGame();else if (id === 'new') {
            if (onNewGame(this.saved, this.unreadable) === 'create') this.on.newGame();else {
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

System.register("chunks:///_virtual/i18n.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './text-en.ts', './text-zh.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, TEXT_EN, TEXT_ZH;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      TEXT_EN = module.TEXT_EN;
    }, function (module) {
      TEXT_ZH = module.TEXT_ZH;
    }],
    execute: function () {
      exports({
        clearMissingAsked: clearMissingAsked,
        extraKeys: extraKeys,
        hasText: hasText,
        isEnglishOnlyKey: isEnglishOnlyKey,
        isLang: isLang,
        language: language,
        missingAskedKeys: missingAskedKeys,
        missingKeys: missingKeys,
        onLanguageChange: onLanguageChange,
        placeholderMismatches: placeholderMismatches,
        placeholders: placeholders,
        setLanguage: setLanguage,
        t: t,
        tLines: tLines,
        textTable: textTable,
        tn: tn
      });
      cclegacy._RF.push({}, "91e53ikw0pDiJANOjpQrHof", "i18n", undefined);
      var LANGS = exports('LANGS', ['en', 'zh']);
      var TABLES = {
        en: TEXT_EN,
        zh: TEXT_ZH
      };

      /** English until the platform side says otherwise (node tests and the balance tools stay English). */
      var current = 'en';
      var listeners = [];
      /** Keys asked for at run time that the English table does not have (a bug: the key is shown). */
      var missingAsked = {};
      function language() {
        return current;
      }

      /** True for a known language id ('en', 'zh'). */
      function isLang(v) {
        return v === 'en' || v === 'zh';
      }

      /** Switches the language; listeners (pages that rebuild) are told when it changes. */
      function setLanguage(l) {
        if (!isLang(l) || l === current) return;
        current = l;
        for (var _iterator = _createForOfIteratorHelperLoose(listeners.slice()), _step; !(_step = _iterator()).done;) {
          var f = _step.value;
          f(l);
        }
      }

      /** Calls `f` after each language change; returns a function that stops it. */
      function onLanguageChange(f) {
        listeners.push(f);
        return function () {
          var i = listeners.indexOf(f);
          if (i >= 0) listeners.splice(i, 1);
        };
      }
      function fill(template, params) {
        if (!params) return template;
        return template.replace(/\{(\w+)\}/g, function (all, name) {
          return Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : all;
        });
      }
      function raw(key, lang) {
        var own = TABLES[lang][key];
        if (own !== undefined) return own;
        return lang === 'en' ? undefined : TEXT_EN[key];
      }

      /** The text of `key` in the current language with its `{name}` placeholders filled. */
      function t(key, params) {
        var s = raw(key, current);
        if (s === undefined) {
          missingAsked[key] = true;
          return key;
        }
        return fill(s, params);
      }

      /**
       * A text with a count: `{n}` is filled with n. English may have a singular form under `<key>.one` (used when
       * n is 1); Chinese has no plural, so it only has `<key>`.
       */
      function tn(key, n, params) {
        var p = _extends({}, params || {}, {
          n: n
        });
        if (n === 1 && TABLES[current][key + '.one'] !== undefined) return t(key + '.one', p);
        return t(key, p);
      }

      /** True if the key exists in English (the table every key must be in). */
      function hasText(key) {
        return TEXT_EN[key] !== undefined;
      }

      /** A text kept as several lines (a monster's description): the key's text split at line breaks. */
      function tLines(key) {
        return t(key).split('\n');
      }

      // ---------------- test hooks ----------------

      /** English-only keys: the singular forms used by tn() (Chinese has no plural). */
      function isEnglishOnlyKey(key) {
        return /\.one$/.test(key);
      }

      /** Keys of the English table that `lang` does not have (English-only plural forms excluded). */
      function missingKeys(lang) {
        return Object.keys(TEXT_EN).filter(function (k) {
          return !isEnglishOnlyKey(k) && TABLES[lang][k] === undefined;
        });
      }

      /** Keys `lang` has that English does not (stale entries). */
      function extraKeys(lang) {
        return Object.keys(TABLES[lang]).filter(function (k) {
          return TEXT_EN[k] === undefined;
        });
      }

      /** The placeholder names of a template, sorted and without repeats. */
      function placeholders(template) {
        var out = {};
        template.replace(/\{(\w+)\}/g, function (_all, name) {
          out[name] = true;
          return '';
        });
        return Object.keys(out).sort();
      }

      /** Keys whose placeholders differ between English and `lang` ("key: {a} vs {b}"). A `.one` form is checked
       * against its plain key's English (it may drop `{n}`). */
      function placeholderMismatches(lang) {
        var out = [];
        for (var _i = 0, _Object$keys = Object.keys(TABLES[lang]); _i < _Object$keys.length; _i++) {
          var k = _Object$keys[_i];
          var en = TEXT_EN[k];
          if (en === undefined) continue;
          var a = placeholders(en).join(','),
            b = placeholders(TABLES[lang][k]).join(',');
          if (a !== b) out.push(k + ': {' + a + '} vs {' + b + '}');
        }
        return out;
      }

      /** Keys asked for with t() that English does not have, since the start or the last clear. */
      function missingAskedKeys() {
        return Object.keys(missingAsked).sort();
      }
      function clearMissingAsked() {
        for (var _i2 = 0, _Object$keys2 = Object.keys(missingAsked); _i2 < _Object$keys2.length; _i2++) {
          var k = _Object$keys2[_i2];
          delete missingAsked[k];
        }
      }

      /** The tables, read-only, for the tests. */
      function textTable(lang) {
        return TABLES[lang];
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/inventory-model.ts", ['cc', './gear2.ts', './gear.ts', './town.ts', './gear-text.ts', './gear-view.ts', './inventory-text.ts'], function (exports) {
  var cclegacy, GEAR, SLOT_IDS, findPiece, unequip, equip, GEAR_TEXT, pageOf, pieceShort, numberChanges, pieceView, INVENTORY_TEXT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      GEAR = module.GEAR;
      SLOT_IDS = module.SLOT_IDS;
    }, function (module) {
      findPiece = module.findPiece;
    }, function (module) {
      unequip = module.unequip;
      equip = module.equip;
    }, function (module) {
      GEAR_TEXT = module.GEAR_TEXT;
    }, function (module) {
      pageOf = module.pageOf;
      pieceShort = module.pieceShort;
      numberChanges = module.numberChanges;
      pieceView = module.pieceView;
    }, function (module) {
      INVENTORY_TEXT = module.INVENTORY_TEXT;
    }],
    execute: function () {
      exports({
        inventoryList: inventoryList,
        inventoryPiece: inventoryPiece,
        pressPiece: pressPiece
      });
      cclegacy._RF.push({}, "0d9e3rJCyBDZq9cj4+H75mn", "inventory-model", undefined); // The inventory page without the engine: worn pieces, the bag (in pages of BAG_PER_PAGE), and one piece in detail
      var BAG_PER_PAGE = exports('BAG_PER_PAGE', 6);
      function inventoryList(c, page) {
        var pg = pageOf(c.inventory.bag, page, BAG_PER_PAGE);
        return {
          title: INVENTORY_TEXT.title,
          sub: INVENTORY_TEXT.sub(c.inventory.bag.length, GEAR.bagSize, c.gold),
          wornTitle: INVENTORY_TEXT.worn,
          worn: SLOT_IDS.map(function (s) {
            var p = c.inventory.equipped[s];
            return {
              id: p ? p.id : null,
              text: INVENTORY_TEXT.slotRow(GEAR_TEXT.slot(s), p ? pieceShort(p) : GEAR_TEXT.empty),
              rarity: p ? p.rarity : null
            };
          }),
          bagTitle: INVENTORY_TEXT.bag,
          bag: pg.items.map(function (p) {
            return {
              id: p.id,
              text: pieceShort(p),
              rarity: p.rarity
            };
          }),
          bagEmpty: c.inventory.bag.length ? '' : INVENTORY_TEXT.bagEmpty,
          page: pg.page,
          pages: pg.pages,
          pageLine: INVENTORY_TEXT.page(pg.page + 1, pg.pages)
        };
      }
      /** One piece in detail, or null if it is not in the inventory. */
      function inventoryPiece(c, id) {
        var f = findPiece(c.inventory, id);
        if (!f) return null;
        var worn = f.where !== 'bag';
        var after = worn ? unequip(c, f.piece.slot) : equip(c, id);
        var changes = after.ok ? numberChanges(c, after.value) : [];
        var other = c.inventory.equipped[f.piece.slot];
        var bagFull = worn && c.inventory.bag.length >= GEAR.bagSize;
        return {
          piece: pieceView(f.piece),
          where: worn ? GEAR_TEXT.wornNow : GEAR_TEXT.inBag,
          worn: worn,
          compareLine: worn ? '' : other ? INVENTORY_TEXT.compareWith(pieceShort(other)) : INVENTORY_TEXT.compareEmpty,
          changesTitle: worn ? INVENTORY_TEXT.offChangesTitle : INVENTORY_TEXT.changesTitle,
          changes: changes.length ? changes : [GEAR_TEXT.noChange],
          button: {
            label: worn ? INVENTORY_TEXT.unequip : INVENTORY_TEXT.equip,
            enabled: after.ok,
            note: bagFull ? INVENTORY_TEXT.bagFull : ''
          }
        };
      }

      /** The detail page's button: wear a bag piece, or take off a worn one. */
      function pressPiece(c, id) {
        var f = findPiece(c.inventory, id);
        if (!f) return {
          ok: false,
          reason: 'no such piece'
        };
        return f.where === 'bag' ? equip(c, id) : unequip(c, f.piece.slot);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/inventory-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './rarity-color.ts', './ui-page.ts', './inventory-model.ts', './inventory-text.ts', './i18n.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, wrapText, rarityColor, UI, UiPage, pressPiece, inventoryPiece, inventoryList, INVENTORY_TEXT, t;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      rarityColor = module.rarityColor;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      pressPiece = module.pressPiece;
      inventoryPiece = module.inventoryPiece;
      inventoryList = module.inventoryList;
    }, function (module) {
      INVENTORY_TEXT = module.INVENTORY_TEXT;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "3336bEHesxMhYKEvN9Qhkpi", "inventory-page", undefined); // The inventory: worn pieces and the bag (paged); tap a piece to see it compared with the worn one and what
      var InventoryPage = exports('InventoryPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(InventoryPage, _UiPage);
        function InventoryPage(c, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.page = 0;
          /** The piece shown in detail, or null for the lists. */
          _this.selected = null;
          _this.c = c;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handles for browser checks. */
        var _proto = InventoryPage.prototype;
        _proto.select = function select(id) {
          this.selected = id;
          this.refresh();
        };
        _proto.wearOrTakeOff = function wearOrTakeOff() {
          if (this.selected === null) return false;
          var r = pressPiece(this.c, this.selected);
          if (!r.ok) return false;
          this.c = r.value;
          this.notice = this.on.changed(this.c) ? '' : t('common.saveFailed');
          this.refresh();
          return true;
        };
        _proto.build = function build() {
          if (this.selected !== null && inventoryPiece(this.c, this.selected)) this.buildPiece(this.selected);else {
            this.selected = null;
            this.buildList();
          }
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -530, UI.red);
        };
        _proto.buildList = function buildList() {
          var _this2 = this;
          var v = inventoryList(this.c, this.page);
          this.page = v.page;
          this.label(v.title, 44, 0, 600, UI.gold);
          this.label(v.sub, 22, 0, 556, UI.dim);
          this.label(v.wornTitle, 22, 0, 514, UI.dim);
          v.worn.forEach(function (r, i) {
            var b = _this2.button(0, 470 - i * 60, 680, 54, r.text, function () {
              if (r.id !== null) _this2.select(r.id);
            }, {
              enabled: r.id !== null,
              size: 22
            });
            if (r.rarity) b.label.color = rarityColor(r.rarity);
          });
          this.label(v.bagTitle, 22, 0, 112, UI.dim);
          if (v.bagEmpty) this.label(wrapText(v.bagEmpty, 50), 22, 0, 30, UI.dim);
          v.bag.forEach(function (r, i) {
            var b = _this2.button(0, 70 - i * 60, 680, 54, r.text, function () {
              if (r.id !== null) _this2.select(r.id);
            }, {
              size: 22
            });
            if (r.rarity) b.label.color = rarityColor(r.rarity);
          });
          if (v.pages > 1) {
            this.button(-220, -318, 110, 60, '<', function () {
              _this2.page -= 1;
              _this2.refresh();
            }, {
              enabled: v.page > 0
            });
            this.label(v.pageLine, 22, 0, -318, UI.text);
            this.button(220, -318, 110, 60, '>', function () {
              _this2.page += 1;
              _this2.refresh();
            }, {
              enabled: v.page < v.pages - 1
            });
          }
          this.button(0, -430, 360, 80, INVENTORY_TEXT.back, function () {
            return _this2.on.back();
          }, {
            primary: true,
            size: 26
          });
        };
        _proto.buildPiece = function buildPiece(id) {
          var _this3 = this;
          var v = inventoryPiece(this.c, id);
          this.label(v.piece.name, 38, 0, 596, rarityColor(v.piece.rarity));
          this.label(v.piece.rarityLine + ' · ' + v.where, 22, 0, 552, UI.dim);
          var y = 512;
          for (var _iterator = _createForOfIteratorHelperLoose(v.piece.lines), _step; !(_step = _iterator()).done;) {
            var l = _step.value;
            y = this.block(l, 26, y, UI.text, 4);
          }
          y -= 18;
          if (v.compareLine) y = this.block(wrapText(v.compareLine, 50), 22, y, UI.dim, 10);
          y = this.block(v.changesTitle, 22, y, UI.dim, 8);
          for (var _iterator2 = _createForOfIteratorHelperLoose(v.changes), _step2; !(_step2 = _iterator2()).done;) {
            var _l = _step2.value;
            y = this.block(wrapText(_l, 50), 22, y, UI.cyan, 4);
          }
          if (v.button.note) this.block(wrapText(v.button.note, 50), 20, -150, UI.red, 0);
          this.button(0, -240, 480, 96, v.button.label, function () {
            return _this3.wearOrTakeOff();
          }, {
            primary: true,
            enabled: v.button.enabled
          });
          this.button(0, -360, 300, 80, INVENTORY_TEXT.backToList, function () {
            return _this3.select(null);
          }, {
            size: 26
          });
        };
        _createClass(InventoryPage, [{
          key: "character",
          get: function get() {
            return this.c;
          }
        }, {
          key: "view",
          get: function get() {
            return this.selected === null ? inventoryList(this.c, this.page) : inventoryPiece(this.c, this.selected);
          }
        }]);
        return InventoryPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/inventory-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ae999TeYmJM04Jg1/mEflh6", "inventory-text", undefined);
      var INVENTORY_TEXT = exports('INVENTORY_TEXT', {
        get title() {
          return t('inventory.title');
        },
        sub: function sub(bag, size, gold) {
          return t('inventory.sub', {
            bag: bag,
            size: size,
            gold: gold
          });
        },
        get worn() {
          return t('inventory.worn');
        },
        get bag() {
          return t('inventory.bag');
        },
        get bagEmpty() {
          return t('inventory.bagEmpty');
        },
        slotRow: function slotRow(slot, piece) {
          return t('inventory.slotRow', {
            slot: slot,
            piece: piece
          });
        },
        page: function page(n, of) {
          return t('common.page', {
            n: n,
            of: of
          });
        },
        get back() {
          return t('common.backToTown');
        },
        get backToList() {
          return t('common.back');
        },
        get equip() {
          return t('inventory.equip');
        },
        get unequip() {
          return t('inventory.unequip');
        },
        compareWith: function compareWith(worn) {
          return t('inventory.compareWith', {
            worn: worn
          });
        },
        get compareEmpty() {
          return t('inventory.compareEmpty');
        },
        get changesTitle() {
          return t('inventory.changesTitle');
        },
        get offChangesTitle() {
          return t('inventory.offChangesTitle');
        },
        get bagFull() {
          return t('inventory.bagFull');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/lang.ts", ['cc', './i18n.ts', './storage.ts'], function (exports) {
  var cclegacy, isLang, setLanguage, storage;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      isLang = module.isLang;
      setLanguage = module.setLanguage;
    }, function (module) {
      storage = module;
    }],
    execute: function () {
      exports({
        chooseLanguage: chooseLanguage,
        defaultLanguage: defaultLanguage,
        initLanguage: initLanguage,
        loadLanguage: loadLanguage,
        systemLanguage: systemLanguage
      });
      cclegacy._RF.push({}, "dde49T27V1EKYYYC9f2XBd0", "lang", undefined);
      var LANG_KEY = exports('LANG_KEY', 'karaya.lang.v1');

      /** The platform's language tag ('' if unknown). */
      function systemLanguage() {
        try {
          if (typeof wx !== 'undefined' && wx) {
            if (typeof wx.getAppBaseInfo === 'function') {
              var l = wx.getAppBaseInfo().language;
              if (typeof l === 'string') return l;
            }
            if (typeof wx.getSystemInfoSync === 'function') {
              var _l = wx.getSystemInfoSync().language;
              if (typeof _l === 'string') return _l;
            }
          }
          var nav = globalThis.navigator;
          if (nav && typeof nav.language === 'string') return nav.language;
        } catch (_unused) {
          // unknown
        }
        return '';
      }

      /** The language for a platform tag when the player has not chosen one: Chinese for "zh...", else English. */
      function defaultLanguage(tag) {
        return /^zh/i.test(tag) ? 'zh' : 'en';
      }

      /** The saved choice, else the platform's default. */
      function loadLanguage(store, tag) {
        if (store === void 0) {
          store = storage;
        }
        if (tag === void 0) {
          tag = systemLanguage();
        }
        var saved = store.get(LANG_KEY);
        return isLang(saved) ? saved : defaultLanguage(tag);
      }

      /** At start (main.ts): the core takes the saved or default language. */
      function initLanguage(store) {
        if (store === void 0) {
          store = storage;
        }
        var l = loadLanguage(store);
        setLanguage(l);
        return l;
      }

      /** The player picked a language: applied at once and saved (false if this device did not keep it). */
      function chooseLanguage(l, store) {
        if (store === void 0) {
          store = storage;
        }
        setLanguage(l);
        return store.set(LANG_KEY, l) !== false;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/limb-pose.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './gestures.ts', './player-pose.ts', './scene-projection.ts'], function (exports) {
  var _extends, cclegacy, FIGHT_SCENE, FIGHT_FIGURE, FIGHT_LAYOUT, FIGHT_LIMBS, FIGHT_LINES, dirVector, guardPoint, playerHitPoint, playerDepth, monsterDepth, axisPoint, travel;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      FIGHT_SCENE = module.FIGHT_SCENE;
      FIGHT_FIGURE = module.FIGHT_FIGURE;
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_LIMBS = module.FIGHT_LIMBS;
      FIGHT_LINES = module.FIGHT_LINES;
    }, function (module) {
      dirVector = module.dirVector;
    }, function (module) {
      guardPoint = module.guardPoint;
      playerHitPoint = module.playerHitPoint;
    }, function (module) {
      playerDepth = module.playerDepth;
      monsterDepth = module.monsterDepth;
      axisPoint = module.axisPoint;
      travel = module.travel;
    }],
    execute: function () {
      exports({
        bodyLean: bodyLean,
        holdDepthScale: holdDepthScale,
        holdTip: holdTip,
        limbRoot: limbRoot,
        pastTip: pastTip,
        pullPoint: pullPoint,
        relaxShare: relaxShare,
        restTip: restTip,
        slotsOf: slotsOf,
        strikeEnd: strikeEnd,
        strikeLimb: strikeLimb,
        strikeSlot: strikeSlot,
        strikeTip: strikeTip,
        windupLean: windupLean
      });
      cclegacy._RF.push({}, "65fddCHKDxMQ65HekiFE9by", "limb-pose", undefined); // Where the monster's limbs are: which limb strikes, where the striking hand is at a phase progress p, and

      /** A limb tip: x, y in body radii from the monster centre on screen (y up), d = drawn size (1 = at the monster). */

      /** Where a strike is heading: your body (hit), your raised guard (block) or the spot you left (dodge). */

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
          y: F.rest.y + sway,
          d: 1
        };
        if (slot === 'right') return {
          x: F.rest.x,
          y: F.rest.y - sway,
          d: 1
        };
        if (slot === 'mouth') return _extends({}, F.mouth, {
          d: 1
        });
        return {
          x: F.tailRest.x,
          y: F.tailRest.y + sway,
          d: 1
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

      /** Drawn size of a limb pulled back in the hold (it sits farther away than the body). */
      function holdDepthScale() {
        return 1 / (1 + FIGHT_SCENE.holdBackShare);
      }

      /**
       * Where a strike from side `dir` ends, in body radii from the monster centre, with its drawn size there: your
       * body at the screen edge on the attack's side (a straight overhead or low one: your head or your middle), your
       * raised guard on that side, or the spot your figure stood on before the dodge.
       */
      function strikeEnd(end, dir, bodyRadius, playerShiftX) {
        if (playerShiftX === void 0) {
          playerShiftX = 0;
        }
        // playerShiftX: where your figure is now (a dodge to the wrong side: the strike follows you and catches you).
        var hit = playerHitPoint(dir);
        var at = end === 'guard' ? guardPoint(dir) : end === 'dodge' ? {
          x: FIGHT_FIGURE.x,
          y: FIGHT_FIGURE.y + FIGHT_FIGURE.size * 0.6
        } : playerShiftX !== 0 ? {
          x: FIGHT_FIGURE.x + playerShiftX + Math.sign(hit.x - FIGHT_FIGURE.x) * FIGHT_FIGURE.size * 0.5,
          y: hit.y
        } : hit;
        var depth = playerDepth(FIGHT_SCENE) * (end === 'guard' ? FIGHT_SCENE.guardDepthShare : 1);
        var tip = {
          x: (at.x - FIGHT_LAYOUT.monsterX) / bodyRadius,
          y: (at.y - FIGHT_LAYOUT.monsterY) / bodyRadius,
          d: monsterDepth(FIGHT_SCENE) / depth
        };
        if (end !== 'guard') return tip;
        // Blocked: the hand stops short of your sword (toward where it came from), so its claws or weapon meet the blade.
        var from = pullPoint(dir, bodyRadius),
          k = FIGHT_SCENE.guardShortShare;
        return {
          x: tip.x + (from.x - tip.x) * k,
          y: tip.y + (from.y - tip.y) * k,
          d: tip.d
        };
      }

      /**
       * The striking tip in the hold: from `from` (where it was when this pose began: at rest, or where a feint's
       * first pose left it) out along the attack line and back (smaller), arriving at pullBy of the hold and waiting.
       */
      function holdTip(from, dir, p, bodyRadius) {
        var k = smooth(p / FIGHT_LIMBS.pullBy);
        var at = lerp(from, pullPoint(dir, bodyRadius), k);
        return {
          x: at.x,
          y: at.y,
          d: from.d + (holdDepthScale() - from.d) * k
        };
      }

      /**
       * The striking tip in the strike: from the pulled-back point straight at the camera to `to` (strikeEnd), moving
       * as a point on a straight line in the world does (it speeds up and grows as it comes near).
       */
      function strikeTip(dir, p, bodyRadius, to) {
        var from = pullPoint(dir, bodyRadius);
        var dm = monsterDepth(FIGHT_SCENE);
        var ax = axisPoint(FIGHT_SCENE);
        var axis = {
          x: (ax.x - FIGHT_LAYOUT.monsterX) / bodyRadius,
          y: (ax.y - FIGHT_LAYOUT.monsterY) / bodyRadius
        };
        var q = travel(from, dm / holdDepthScale(), to, dm / to.d, p, axis);
        return {
          x: q.x,
          y: q.y,
          d: dm / q.depth
        };
      }

      /** Where a dodged strike carries on to after it passed the spot you left: on past it, bigger. */
      function pastTip(dir, bodyRadius) {
        var a = pullPoint(dir, bodyRadius),
          b = strikeEnd('dodge', dir, bodyRadius);
        return {
          x: b.x + (b.x - a.x) * 0.5,
          y: b.y + (b.y - a.y) * 0.5,
          d: b.d * 1.4
        };
      }

      /** The wind-up leans the body nearer (metres toward the camera): in over the hold, held through the strike. */
      function windupLean(phase, p) {
        return FIGHT_SCENE.windupLeanM * (phase === 'hold' ? smooth(p) : 1);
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

System.register("chunks:///_virtual/lines-model.ts", ['cc', './monster.ts', './config.ts', './dodge-buttons.ts', './i18n.ts', './hit.ts'], function (exports) {
  var cclegacy, naturalGuard, currentStage, fightPerfectMs, attackHoldMs, attackById, FIGHT_LINES, DODGE_UI, t, isWide;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      naturalGuard = module.naturalGuard;
      currentStage = module.currentStage;
      fightPerfectMs = module.fightPerfectMs;
      attackHoldMs = module.attackHoldMs;
      attackById = module.attackById;
    }, function (module) {
      FIGHT_LINES = module.FIGHT_LINES;
    }, function (module) {
      DODGE_UI = module.DODGE_UI;
    }, function (module) {
      t = module.t;
    }, function (module) {
      isWide = module.isWide;
    }],
    execute: function () {
      exports({
        counterWord: counterWord,
        crossStyle: crossStyle,
        dodgeTagText: dodgeTagText,
        emptyLinesMemory: emptyLinesMemory,
        keepTagInside: keepTagInside,
        lineStates: lineStates,
        lineStyle: lineStyle,
        tagHalfWidthGuess: tagHalfWidthGuess,
        tellColor: tellColor,
        windupPhase: windupPhase
      });
      cclegacy._RF.push({}, "bf1035SI+tJA7hwipGbnW2O", "lines-model", undefined);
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

      /** The perfect-counter window of this wind-up's attack in this fight (core fightPerfectMs). */
      function perfectMs(f, attackId) {
        var st = currentStage(f);
        if (!st.attacks.some(function (x) {
          return x.id === attackId;
        })) return 0;
        return fightPerfectMs(f, attackHoldMs(f, attackById(st, attackId)));
      }

      /** What one line shows. `base` is the guard; the other fields are layers drawn on top. */

      /** What the page remembers from events, for the lines (fight times unless named real). */

      function emptyLinesMemory() {
        return {
          switchedAtMs: null,
          feintFrom: null,
          riposteStartedAtMs: null,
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
        var strip = m.guardStrip && f.timeMs < m.guardStrip.untilMs ? naturalGuard(f).filter(function (d) {
          return m.guard.indexOf(d) < 0;
        }) : [];
        return DIRS.map(function (dir) {
          var guarded = m.guard.indexOf(dir) >= 0;
          var base = staggered ? 'stagger' : roaring ? 'roar' : guarded ? 'guarded' : 'open';
          var attack = null;
          if (w && ph && w.dir === dir) {
            attack = {
              kind: w.kind,
              phase: ph.phase,
              p: ph.p,
              counterNow: ph.phase === 'hold',
              perfectNow: ph.phase === 'hold' && (ph.feintPose ? w.feintAtMs : w.strikeAtMs) - f.timeMs <= perfectMs(f, w.attackId),
              riposte: mem.riposteStartedAtMs === w.startedAtMs,
              dodge: w.dodge,
              perfectDodgeNow: w.dodge !== 'none' && left <= f.tuning.perfectDodgeWindowMs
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
            guardBroken: guardBroken,
            stripped: strip.indexOf(dir) >= 0
          };
        });
      }

      /** How one line is drawn: colours (r, g, b, alpha 0..255), widths, the word, the block bar. */

      /** The dodge tag's words: "← dodge" (dodge to the left), "dodge →", "← dodge →" (either side), "no dodge". */
      function dodgeTagText(d) {
        return t(d === 'left' ? 'fight.tag.dodgeLeft' : d === 'right' ? 'fight.tag.dodgeRight' : d === 'both' ? 'fight.tag.dodgeBoth' : 'fight.tag.noDodge');
      }
      var C = FIGHT_LINES.colors;
      var withAlpha = function withAlpha(c, a) {
        return [c[0], c[1], c[2], Math.round(Math.max(0, Math.min(255, a)))];
      };

      /** The tell colour of an attack (the fight page's colour meanings: red, purple, white; orange = riposte). */
      function tellColor(kind, riposte) {
        if (riposte && kind === 'normal') return C.riposte;
        return kind === 'unblockable' ? C.unblockable : kind === 'counterOnly' ? C.counterOnly : C.normal;
      }

      /** The word on an attack line: where to swipe while it can be countered ("COUNTER →", the arrow pointing along
       * the line, the way to swipe), "COUNTER!" on a white (counter-only) line, DODGE on purple in the strike. */
      function counterWord(dir) {
        return t('fight.tag.counter', {
          arrow: ARROWS[dir]
        });
      }
      var ARROWS = {
        N: '↑',
        NE: '↗',
        E: '→',
        SE: '↘',
        S: '↓',
        SW: '↙',
        W: '←',
        NW: '↖'
      };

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
        var cracked = s.stripped && s.base === 'open';
        if (cracked) {
          line = withAlpha(C.guardLine, 170);
          head = withAlpha(C.guardHead, 120);
          dashed = true;
        }
        if (s.feintGhost > 0 && !s.attack) {
          line = withAlpha(C.feintGhost, C.feintGhost[3] * s.feintGhost);
          head = line;
          width = L.width + 2;
          dashed = true;
        }
        var a = s.attack;
        if (a) {
          var col = tellColor(a.kind, a.riposte);
          if (a.phase === 'hold') {
            var alpha = 255 * (L.flashBase + L.flashSwing * (2 * flash - 1));
            line = withAlpha(col, alpha);
            width = L.width + (L.holdMaxWidth - L.width) * a.p;
          } else {
            line = withAlpha(col, 235);
            width = L.strikeWidth;
          }
          head = withAlpha(col, 255);
          if (a.counterNow) head = C.counterNow;
          if (a.perfectNow) {
            line = withAlpha(C.perfectNow, 250);
            head = C.perfectNow;
            width = L.holdMaxWidth + 2;
          }
          if (a.perfectNow) {
            word = t('fight.tag.perfect', {
              arrow: ARROWS[s.dir]
            });
            wordColor = C.perfectNow;
          } else if (a.counterNow) {
            word = counterWord(s.dir) + (a.kind === 'counterOnly' ? '!' : '');
            wordColor = a.kind === 'counterOnly' ? C.counterOnly : C.counterNow;
          } else if (a.kind === 'unblockable') {
            word = t('fight.tag.dodge');
            wordColor = C.unblockable;
          } else if (a.riposte) {
            word = t('fight.tag.riposte');
            wordColor = C.riposte;
          }
        }
        var dodgeTag = a ? {
          text: dodgeTagText(a.dodge),
          color: a.dodge === 'none' ? DODGE_UI.noDodge : a.perfectDodgeNow ? C.counterNow : DODGE_UI.tag,
          side: a.dodge,
          perfectNow: a.perfectDodgeNow
        } : null;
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
          bar: bar,
          cracked: cracked,
          dodgeTag: dodgeTag
        };
      }

      /** The centre crosshair: red-faint when the centre is open, blue when covered, gold-ish when staggered. */
      function crossStyle(f) {
        if (f.monster.phase === 'staggered') return C.staggerHead;
        return f.monster.guard.indexOf('C') >= 0 ? C.crossGuard : C.crossOpen;
      }

      /**
       * A tag's centre x kept so the whole tag stays on screen: `halfWidth` = half the drawn text width, `screenHalfW` =
       * half the screen, `margin` = room kept to the edge (also for the arena's shake). Review 2: "PERFECT ←" on the
       * left line was cut at the screen edge.
       */
      function keepTagInside(x, halfWidth, screenHalfW, margin) {
        if (margin === void 0) {
          margin = FIGHT_LINES.tagMargin;
        }
        var lim = Math.max(0, screenHalfW - margin - halfWidth);
        return Math.max(-lim, Math.min(lim, x));
      }

      /** A safe guess of a tag's half width before the engine has measured it (bold capitals, arrows: 0.72 em; a
       * Chinese character: 1.05 em). */
      function tagHalfWidthGuess(text, font) {
        var chars = Array.from(text);
        var wide = chars.filter(isWide).length;
        return ((chars.length - wide) * 0.72 + wide * 1.05) * font / 2;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/lines-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './config.ts', './gestures.ts', './lines-model.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Node, Layers, UITransform, Graphics, Color, makeLabel, FIGHT_LAYOUT, FIGHT_LINES, dirVector, emptyLinesMemory, lineStates, lineStyle, keepTagInside, crossStyle, tagHalfWidthGuess;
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
      keepTagInside = module.keepTagInside;
      crossStyle = module.crossStyle;
      tagHalfWidthGuess = module.tagHalfWidthGuess;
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
          /** The attack's dodge tag (lines-model dodgeTag: "← dodge", "dodge →", "← dodge →", "no dodge"). */
          this.dodgeTag = void 0;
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
          this.dodgeTag = makeLabel(this.node, '', FIGHT_LINES.wordFont - 2, 0, 0);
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
              this.mem.riposteStartedAtMs = e.riposte ? e.atMs : null;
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
                atRealMs: realMs,
                guarded: e.blocked,
                heavy: e.crit || !!e.skillId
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
          this.dodgeTag.node.active = false;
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
            if (st.cracked) {
              // A stripped guard side: a red crack across the broken blue line.
              var mx = cx + v.x * FIGHT_LINES.length * 0.5,
                my = cy + v.y * FIGHT_LINES.length * 0.5,
                px = -v.y,
                py = v.x;
              g.strokeColor = col(FIGHT_LINES.colors.guardBroken);
              g.lineWidth = 4;
              g.moveTo(mx + px * 14 - v.x * 8, my + py * 14 - v.y * 8);
              g.lineTo(mx + px * 4 + v.x * 6, my + py * 4 + v.y * 6);
              g.lineTo(mx - px * 4 - v.x * 6, my - py * 4 - v.y * 6);
              g.lineTo(mx - px * 14 + v.x * 8, my - py * 14 + v.y * 8);
              g.stroke();
            }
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
              var _px = -v.y,
                _py = v.x,
                h = FIGHT_LINES.blockBarLength / 2;
              g.lineWidth = FIGHT_LINES.blockBarWidth;
              g.strokeColor = col(st.bar.color);
              if (st.bar.broken) {
                var gap = 7,
                  tw = 0.35;
                g.moveTo(bx + _px * gap, by + _py * gap);
                g.lineTo(bx + (_px + v.x * tw) * h, by + (_py + v.y * tw) * h);
                g.moveTo(bx - _px * gap, by - _py * gap);
                g.lineTo(bx - (_px - v.x * tw) * h, by - (_py - v.y * tw) * h);
              } else {
                g.moveTo(bx + _px * h, by + _py * h);
                g.lineTo(bx - _px * h, by - _py * h);
              }
              g.stroke();
            }
            if (st.word) {
              this.word.node.active = true;
              this.word.string = st.word;
              this.word.color = col(st.wordColor);
              this.word.node.setPosition(keepTagInside(cx + v.x * FIGHT_LINES.wordRadius, this.halfWidth(this.word, FIGHT_LINES.wordFont), FIGHT_LAYOUT.halfW), cy + v.y * FIGHT_LINES.wordRadius, 0);
            }
            if (st.dodgeTag) {
              // Under the word (or in its place), kept on screen.
              var t = st.dodgeTag;
              this.dodgeTag.node.active = true;
              this.dodgeTag.string = t.text;
              this.dodgeTag.color = col(t.color);
              var tx = keepTagInside(cx + v.x * FIGHT_LINES.wordRadius, this.halfWidth(this.dodgeTag, FIGHT_LINES.wordFont - 2), FIGHT_LAYOUT.halfW);
              var ty = cy + v.y * FIGHT_LINES.wordRadius - (st.word ? FIGHT_LINES.wordFont + 6 : 0);
              this.dodgeTag.node.setPosition(tx, ty, 0);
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

        /** Half the drawn width of a tag: measured by the engine after the text is set, else a safe guess. */;
        _proto.halfWidth = function halfWidth(label, font) {
          label.updateRenderData(true);
          var w = label.node.getComponent(UITransform).width;
          return w > 0 ? w / 2 : tagHalfWidthGuess(label.string, font);
        }

        /** The player's slash as a white streak across the monster along the swipe; a stab as a widening ring. */;
        _proto.drawPlayerFx = function drawPlayerFx(g, realMs) {
          if (!this.fx) return;
          var t = (realMs - this.fx.atRealMs) / FIGHT_LINES.playerFxMs;
          if (t < 0 || t >= 1) return;
          var c = this.fx.guarded ? [170, 200, 235, 200] : this.fx.heavy ? [255, 225, 120, 255] : FIGHT_LINES.colors.playerFx;
          var fade = 1 - t;
          var core = this.fx.heavy ? 9 : 6;
          if (this.fx.dir === null) {
            // Stab: a ring bursting from the crosshair with short rays (a heavy stab: bigger).
            var big = this.fx.heavy ? 1.5 : 1;
            g.strokeColor = new Color(c[0], c[1], c[2], Math.round(c[3] * fade));
            g.lineWidth = core;
            g.circle(FIGHT_LAYOUT.monsterX, FIGHT_LAYOUT.monsterY, (16 + t * 60) * big);
            g.stroke();
            if (!this.fx.guarded) {
              g.lineWidth = 4;
              for (var i = 0; i < 8; i++) {
                var _a = i * Math.PI / 4 + Math.PI / 8,
                  r0 = (20 + t * 50) * big,
                  r1 = (34 + t * 90) * big;
                g.moveTo(FIGHT_LAYOUT.monsterX + Math.cos(_a) * r0, FIGHT_LAYOUT.monsterY + Math.sin(_a) * r0);
                g.lineTo(FIGHT_LAYOUT.monsterX + Math.cos(_a) * r1, FIGHT_LAYOUT.monsterY + Math.sin(_a) * r1);
              }
              g.stroke();
            }
            return;
          }
          var v = dirVector(this.fx.dir);
          var r = FIGHT_LINES.length * 0.85;
          // Into a guard the streak stops at the guard line instead of cutting through.
          var a = -1 + t * 0.6,
            b = this.fx.guarded ? Math.min(-0.15, -0.3 + t * 1.6) : Math.min(1, -0.3 + t * 1.6);
          var x0 = FIGHT_LAYOUT.monsterX + v.x * r * a,
            y0 = FIGHT_LAYOUT.monsterY + v.y * r * a;
          var x1 = FIGHT_LAYOUT.monsterX + v.x * r * b,
            y1 = FIGHT_LAYOUT.monsterY + v.y * r * b;
          // A wide faint glow under a bright core line.
          g.strokeColor = new Color(c[0], c[1], c[2], Math.round(c[3] * 0.3 * fade));
          g.lineWidth = core * 3;
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
          g.stroke();
          g.strokeColor = new Color(c[0], c[1], c[2], Math.round(c[3] * fade));
          g.lineWidth = core;
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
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

System.register("chunks:///_virtual/main", ['./boot.ts', './balance.ts', './bots.ts', './character.ts', './climb2.ts', './combat2.ts', './bots2.ts', './changes.ts', './character2.ts', './climb.ts', './combat.ts', './floors.ts', './gear2.ts', './monsters.ts', './run2.ts', './skills.ts', './targets.ts', './text-en.ts', './text-zh.ts', './tuning.ts', './tutorial.ts', './floors2.ts', './gear.ts', './i18n.ts', './monster.ts', './names.ts', './rng.ts', './run-state.ts', './run.ts', './save.ts', './town.ts', './types.ts', './flow.ts', './main.ts', './blacksmith-model.ts', './blacksmith-page.ts', './blacksmith-text.ts', './charsheet-model.ts', './charsheet-page.ts', './gear-text.ts', './gear-view.ts', './hit.ts', './portrait.ts', './rarity-color.ts', './ui-page.ts', './upright-cover.ts', './upright.ts', './whats-new-text.ts', './whats-new.ts', './create-model.ts', './create-page.ts', './config.ts', './dodge-buttons-view.ts', './dodge-buttons.ts', './feel-model.ts', './feel-view.ts', './fight-page.ts', './fight-sounds-view.ts', './fight-sounds.ts', './frame.ts', './gestures.ts', './hint-model.ts', './limb-pose.ts', './lines-model.ts', './lines-view.ts', './monster-view.ts', './pause-menu.ts', './player-pose.ts', './player-view.ts', './scene-model.ts', './scene-projection.ts', './scene-view.ts', './gate-model.ts', './gate-page.ts', './gate-text.ts', './home-model.ts', './home-page.ts', './inventory-model.ts', './inventory-page.ts', './inventory-text.ts', './merchant-model.ts', './merchant-page.ts', './merchant-text.ts', './result-model.ts', './result-page.ts', './result-text.ts', './run-model.ts', './run-page.ts', './run-text.ts', './town-model.ts', './town-page.ts', './town-text.ts', './config2.ts', './tune-panel.ts', './tune-store.ts', './tune-values.ts', './tutorial-model.ts', './tutorial-page.ts', './audio-settings.ts', './audio.ts', './clipboard.ts', './lang.ts', './save-slot.ts', './storage.ts', './tutorial-seen.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/main.ts", ['cc', './boot.ts', './flow.ts', './lang.ts'], function () {
  var cclegacy, startGame, flow, initLanguage;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      startGame = module.startGame;
    }, function (module) {
      flow = module.flow;
    }, function (module) {
      initLanguage = module.initLanguage;
    }],
    execute: function () {
      cclegacy._RF.push({}, "0d607+5Cx1NBL6dz373YQcb", "main", undefined);

      // The language first (saved choice, else the phone's), then the home page (Continue / New game); flow.ts moves
      // between the pages.
      initLanguage();
      startGame(function () {
        return flow.homePage();
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/merchant-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './gear2.ts', './gear.ts', './town.ts', './gear-view.ts', './merchant-text.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, MERCHANT, GEAR, pieceStats, statText, sellPrice, buyPotion, merchantOffers, buyPiece, merchantLevel, sellPiece, pieceShort, pageOf, MERCHANT_TEXT;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      MERCHANT = module.MERCHANT;
      GEAR = module.GEAR;
    }, function (module) {
      pieceStats = module.pieceStats;
      statText = module.statText;
      sellPrice = module.sellPrice;
    }, function (module) {
      buyPotion = module.buyPotion;
      merchantOffers = module.merchantOffers;
      buyPiece = module.buyPiece;
      merchantLevel = module.merchantLevel;
      sellPiece = module.sellPiece;
    }, function (module) {
      pieceShort = module.pieceShort;
      pageOf = module.pageOf;
    }, function (module) {
      MERCHANT_TEXT = module.MERCHANT_TEXT;
    }],
    execute: function () {
      exports({
        merchantView: merchantView,
        pressMerchant: pressMerchant
      });
      cclegacy._RF.push({}, "03856/nTQtNMpti4PEXoK3n", "merchant-model", undefined); // The merchant without the engine (outline 7: "buy potions"; basic gear and selling loot are an agent's reading):
      var SELL_PER_PAGE = exports('SELL_PER_PAGE', 7);
      /** `armed` = the bag piece whose Sell was pressed once (the next press sells it). */
      function merchantView(c, tab, page, armed) {
        if (page === void 0) {
          page = 0;
        }
        if (armed === void 0) {
          armed = null;
        }
        var tabs = ['buy', 'sell'].map(function (id) {
          return {
            id: id,
            label: id === 'buy' ? MERCHANT_TEXT.buyTab : MERCHANT_TEXT.sellTab,
            selected: id === tab
          };
        });
        if (tab === 'buy') {
          var rows = [{
            text: MERCHANT_TEXT.potion(Math.round(MERCHANT.potionHeal * 100), c.inventory.potions, MERCHANT.potionMax),
            rarity: null,
            button: MERCHANT_TEXT.price(MERCHANT.potionPrice),
            enabled: buyPotion(c).ok,
            press: {
              kind: 'potion'
            }
          }];
          for (var _iterator = _createForOfIteratorHelperLoose(merchantOffers(c)), _step; !(_step = _iterator()).done;) {
            var o = _step.value;
            var main = pieceStats(o.piece)[0];
            rows.push({
              text: MERCHANT_TEXT.gear(pieceShort(o.piece), statText(main.stat, main.value)),
              rarity: o.piece.rarity,
              button: MERCHANT_TEXT.price(o.price),
              enabled: buyPiece(c, o.piece.slot).ok,
              press: {
                kind: 'piece',
                slot: o.piece.slot
              }
            });
          }
          return {
            title: MERCHANT_TEXT.title,
            sub: MERCHANT_TEXT.sub(c.gold),
            tabs: tabs,
            note: MERCHANT_TEXT.basicNote(merchantLevel(c)),
            rows: rows,
            empty: '',
            page: 0,
            pages: 1,
            pageLine: ''
          };
        }
        var pg = pageOf(c.inventory.bag, page, SELL_PER_PAGE);
        return {
          title: MERCHANT_TEXT.title,
          sub: MERCHANT_TEXT.sub(c.gold),
          tabs: tabs,
          note: MERCHANT_TEXT.sellNote,
          rows: pg.items.map(function (p) {
            return {
              text: pieceShort(p),
              rarity: p.rarity,
              button: armed === p.id ? MERCHANT_TEXT.sellSure(sellPrice(p)) : MERCHANT_TEXT.sellButton(sellPrice(p)),
              enabled: true,
              press: {
                kind: 'sell',
                id: p.id
              }
            };
          }),
          empty: c.inventory.bag.length ? '' : MERCHANT_TEXT.sellEmpty,
          page: pg.page,
          pages: pg.pages,
          pageLine: MERCHANT_TEXT.page(pg.page + 1, pg.pages)
        };
      }

      /** Does one press: buy a potion or a piece, or sell a bag piece. Returns the new character and the line to show. */
      function pressMerchant(c, p) {
        if (p.kind === 'potion') {
          var _r = buyPotion(c);
          return _r.ok ? {
            ok: true,
            value: {
              character: _r.value,
              message: MERCHANT_TEXT.bought(MERCHANT_TEXT.potionName)
            }
          } : _r;
        }
        if (p.kind === 'piece') {
          if (c.inventory.bag.length >= GEAR.bagSize) return {
            ok: false,
            reason: MERCHANT_TEXT.bagFull
          };
          var _r2 = buyPiece(c, p.slot);
          return _r2.ok ? {
            ok: true,
            value: {
              character: _r2.value.character,
              message: MERCHANT_TEXT.bought(pieceShort(_r2.value.piece))
            }
          } : _r2;
        }
        var piece = c.inventory.bag.find(function (x) {
          return x.id === p.id;
        });
        var r = sellPiece(c, p.id);
        return r.ok ? {
          ok: true,
          value: {
            character: r.value.character,
            message: MERCHANT_TEXT.sold(piece ? pieceShort(piece) : '', r.value.gold)
          }
        } : r;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/merchant-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './rarity-color.ts', './ui-page.ts', './merchant-model.ts', './merchant-text.ts', './i18n.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, wrapText, rarityColor, UI, UiPage, pressMerchant, merchantView, MERCHANT_TEXT, t, language;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      rarityColor = module.rarityColor;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      pressMerchant = module.pressMerchant;
      merchantView = module.merchantView;
    }, function (module) {
      MERCHANT_TEXT = module.MERCHANT_TEXT;
    }, function (module) {
      t = module.t;
      language = module.language;
    }],
    execute: function () {
      cclegacy._RF.push({}, "18fe5o0doZKPIABi048BA45", "merchant-page", undefined); // The merchant: Buy (healing potions, basic gear) and Sell (bag pieces; Sell asks once: "Sure?"). Every trade is
      var MerchantPage = exports('MerchantPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(MerchantPage, _UiPage);
        function MerchantPage(c, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.tab = 'buy';
          _this.page = 0;
          _this.armed = null;
          _this.message = '';
          _this.c = c;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handles for browser checks. */
        var _proto = MerchantPage.prototype;
        _proto.showTab = function showTab(t) {
          this.tab = t;
          this.page = 0;
          this.armed = null;
          this.message = '';
          this.refresh();
        };
        _proto.press = function press(p) {
          if (p.kind === 'sell' && this.armed !== p.id) {
            this.armed = p.id;
            this.refresh();
            return false;
          }
          this.armed = null;
          var r = pressMerchant(this.c, p);
          if (!r.ok) {
            this.message = r.reason;
            this.refresh();
            return false;
          }
          this.c = r.value.character;
          this.message = r.value.message;
          this.notice = this.on.changed(this.c) ? '' : t('common.saveFailed');
          this.refresh();
          return true;
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = merchantView(this.c, this.tab, this.page, this.armed);
          this.page = v.page;
          this.label(v.title, 44, 0, 600, UI.gold);
          this.label(v.sub, 26, 0, 552, UI.gold);
          v.tabs.forEach(function (t, i) {
            return _this2.button(i === 0 ? -130 : 130, 486, 230, 66, t.label, function () {
              return _this2.showTab(t.id);
            }, {
              selected: t.selected,
              size: 28
            });
          });
          this.block(wrapText(v.note, language() === 'zh' ? 52 : 56), language() === 'zh' ? 20 : 19, 440, UI.dim, 0); // Chinese stays at 20 or larger
          if (v.empty) this.label(v.empty, 22, 0, 300, UI.dim);
          v.rows.forEach(function (r, i) {
            var y = 350 - i * 74;
            var l = _this2.leftLabel(wrapText(r.text, 36), 20, -350, y, r.rarity ? rarityColor(r.rarity) : UI.text);
            l.lineHeight = 24;
            _this2.button(275, y, 170, 60, r.button, function () {
              return _this2.press(r.press);
            }, {
              enabled: r.enabled,
              size: 22,
              primary: _this2.armed !== null && r.press.kind === 'sell' && r.press.id === _this2.armed
            });
          });
          if (v.pages > 1) {
            this.button(-220, -200, 110, 60, '<', function () {
              _this2.page -= 1;
              _this2.armed = null;
              _this2.refresh();
            }, {
              enabled: v.page > 0
            });
            this.label(v.pageLine, 22, 0, -200, UI.text);
            this.button(220, -200, 110, 60, '>', function () {
              _this2.page += 1;
              _this2.armed = null;
              _this2.refresh();
            }, {
              enabled: v.page < v.pages - 1
            });
          }
          if (this.message) this.label(wrapText(this.message, 54), 22, 0, -290, UI.cyan);
          this.button(0, -430, 360, 80, MERCHANT_TEXT.back, function () {
            return _this2.on.back();
          }, {
            primary: true,
            size: 26
          });
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -530, UI.red);
        };
        _createClass(MerchantPage, [{
          key: "character",
          get: function get() {
            return this.c;
          }
        }, {
          key: "view",
          get: function get() {
            return merchantView(this.c, this.tab, this.page, this.armed);
          }
        }]);
        return MerchantPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/merchant-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "ab915PvjhZCpL4T4ZcRhhw2", "merchant-text", undefined);
      var MERCHANT_TEXT = exports('MERCHANT_TEXT', {
        get title() {
          return t('merchant.title');
        },
        sub: function sub(gold) {
          return t('merchant.sub', {
            gold: gold
          });
        },
        get buyTab() {
          return t('merchant.buyTab');
        },
        get sellTab() {
          return t('merchant.sellTab');
        },
        potion: function potion(healPct, have, max) {
          return t('merchant.potion', {
            pct: healPct,
            have: have,
            max: max
          });
        },
        gear: function gear(piece, line) {
          return t('merchant.gear', {
            piece: piece,
            line: line
          });
        },
        price: function price(gold) {
          return t('merchant.price', {
            gold: gold
          });
        },
        basicNote: function basicNote(level) {
          return t('merchant.basicNote', {
            level: level
          });
        },
        get sellNote() {
          return t('merchant.sellNote');
        },
        get sellEmpty() {
          return t('merchant.sellEmpty');
        },
        sellButton: function sellButton(gold) {
          return t('merchant.sellButton', {
            gold: gold
          });
        },
        sellSure: function sellSure(gold) {
          return t('merchant.sellSure', {
            gold: gold
          });
        },
        page: function page(n, of) {
          return t('common.page', {
            n: n,
            of: of
          });
        },
        get back() {
          return t('common.backToTown');
        },
        bought: function bought(what) {
          return t('merchant.bought', {
            what: what
          });
        },
        sold: function sold(what, gold) {
          return t('merchant.sold', {
            what: what,
            gold: gold
          });
        },
        get potionName() {
          return t('merchant.potionName');
        },
        get bagFull() {
          return t('merchant.bagFull');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/monster-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './monsters.ts', './config.ts', './limb-pose.ts', './lines-model.ts', './scene-projection.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, Color, Node, Layers, UITransform, UIOpacity, Graphics, MONSTERS, FIGHT_LAYOUT, FIGHT_FEEL, FIGHT_SCENE, FIGHT_LIMBS, strikeEnd, pullPoint, holdDepthScale, pastTip, slotsOf, restTip, strikeSlot, holdTip, strikeTip, bodyLean, windupLean, limbRoot, relaxShare, windupPhase, tellColor, project;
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
      UIOpacity = module.UIOpacity;
      Graphics = module.Graphics;
    }, function (module) {
      MONSTERS = module.MONSTERS;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_FEEL = module.FIGHT_FEEL;
      FIGHT_SCENE = module.FIGHT_SCENE;
      FIGHT_LIMBS = module.FIGHT_LIMBS;
    }, function (module) {
      strikeEnd = module.strikeEnd;
      pullPoint = module.pullPoint;
      holdDepthScale = module.holdDepthScale;
      pastTip = module.pastTip;
      slotsOf = module.slotsOf;
      restTip = module.restTip;
      strikeSlot = module.strikeSlot;
      holdTip = module.holdTip;
      strikeTip = module.strikeTip;
      bodyLean = module.bodyLean;
      windupLean = module.windupLean;
      limbRoot = module.limbRoot;
      relaxShare = module.relaxShare;
    }, function (module) {
      windupPhase = module.windupPhase;
      tellColor = module.tellColor;
    }, function (module) {
      project = module.project;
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
      var FM = FIGHT_FEEL.monster;
      var NO_FEEL = {
        flash: 0,
        offset: {
          x: 0,
          y: 0
        },
        scaleX: 1,
        scaleY: 1,
        fling: 0,
        away: 0
      };
      /** Shapes that hover over the floor (no legs, a fainter shadow). */
      var HOVER = {
        bat: true,
        wraith: true
      };
      /** Extra metres a stagger rocks the body back, and a death throws it back. Agent's choices. */
      var STAGGER_BACK_M = 0.15;
      var DEATH_BACK_M = 0.5;

      /** What the page tells the monster view each frame beyond the fight state. */

      /** A tip on screen (body radii from the anchor, FIGHT_LAYOUT.monsterX/Y) or on the body (body radii from its centre). */

      var shade = function shade(c, k, a) {
        if (a === void 0) {
          a = 255;
        }
        return rgba(Math.round(Math.min(255, c.r * k)), Math.round(Math.min(255, c.g * k)), Math.round(Math.min(255, c.b * k)), a);
      };
      var toward = function toward(c, w, k, a) {
        if (a === void 0) {
          a = 255;
        }
        return rgba(Math.round(c.r + (w - c.r) * k), Math.round(c.g + (w - c.g) * k), Math.round(c.b + (w - c.b) * k), a);
      };
      var MonsterView = exports('MonsterView', /*#__PURE__*/function () {
        function MonsterView() {
          this.node = void 0;
          this.g = void 0;
          /** The striking limb, drawn in front of the lines and of you (it comes at the camera). */
          this.front = null;
          this.fg = null;
          this.frontOpacity = null;
          /** Where each limb's tip is now. */
          this.tips = {};
          /** The pose the striking limb started from (set when a hold begins, also at a feint's switch). */
          this.hold = null;
          this.switchedAtMs = null;
          this.lastRealMs = 0;
          /** The limb that struck last (the wind-up is gone once the hit lands). */
          this.lastSlot = null;
          /** After the hit: the limb at your edge, caught at your guard, thrown back by a counter or carried past you by a dodge (screen tip). */
          this.heldLimb = null;
          /** Real time the monster died (collapse and fade). */
          this.diedAtMs = null;
          /** Idle limbs flung out by a hit this frame (0..1). */
          this.flingNow = 0;
          this.opacity = void 0;
          /** This frame's node transform (local = (screen - pos) / scale) and the body centre in node coordinates. */
          this.T = {
            x: 0,
            y: 0,
            sx: 1,
            sy: 1,
            bx: 0,
            by: 0
          };
          /** Your sideways slide last frame (px), for a strike that catches a wrong-way dodge. */
          this.playerShiftX = 0;
        }
        var _proto = MonsterView.prototype;
        _proto.build = function build(parent) {
          this.node = new Node('monster');
          this.node.layer = Layers.Enum.UI_2D;
          this.node.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(this.node);
          this.opacity = this.node.addComponent(UIOpacity);
          this.g = this.node.addComponent(Graphics);
          this.g.lineCap = Graphics.LineCap.ROUND;
          this.g.lineJoin = Graphics.LineJoin.ROUND;
        }

        /** The node for the striking limb, built after the lines and the player so it is drawn over them. */;
        _proto.buildFront = function buildFront(parent) {
          var n = new Node('monster-front');
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          parent.addChild(n);
          this.frontOpacity = n.addComponent(UIOpacity);
          this.fg = n.addComponent(Graphics);
          this.fg.lineCap = Graphics.LineCap.ROUND;
          this.fg.lineJoin = Graphics.LineJoin.ROUND;
          this.front = n;
        };
        _proto.reset = function reset() {
          this.tips = {};
          this.hold = null;
          this.switchedAtMs = null;
          this.lastSlot = null;
          this.heldLimb = null;
          this.diedAtMs = null;
          this.flingNow = 0;
          if (this.opacity) this.opacity.opacity = 255;
          if (this.frontOpacity) this.frontOpacity.opacity = 255;
        };
        _proto.onEvent = function onEvent(e, realMs) {
          var _this = this;
          var r = FIGHT_LAYOUT.bodyRadius;
          var at = function at(slot, tip, ms) {
            if (slot) _this.heldLimb = {
              slot: slot,
              at: tip,
              untilMs: realMs + ms
            };
          };
          if (e.type === 'windupStart') this.switchedAtMs = null;else if (e.type === 'windupFeint') this.switchedAtMs = e.atMs;
          // Your guard (or the Iron Wall) catches the limb in front of you for a moment.
          else if (e.type === 'blocked') at(this.lastSlot, strikeEnd('guard', e.dir, r), FM.blockedHoldMs);else if (e.type === 'guardBreak') at(this.lastSlot, strikeEnd('guard', e.dir, r), FM.blockedHoldMs);
          // A hit ends big at your edge on its side.
          else if (e.type === 'monsterHit') at(this.lastSlot, strikeEnd('hit', e.dir, r, e.dodgeMiss ? this.playerShiftX : 0), FIGHT_LIMBS.hitHoldMs);
          // A perfect counter throws the limb back past where it was pulled to, farther away (a normal counter lets
          // the strike come on: it ends caught at your guard, the 'blocked' that follows).
          else if (e.type === 'countered' && e.perfect) {
            var p = pullPoint(e.dir, r);
            at(this.lastSlot, {
              x: p.x * FM.counterThrowReach,
              y: p.y * FM.counterThrowReach,
              d: holdDepthScale() * 0.85
            }, FM.counterThrowMs);
          }
          // A dodged strike carries on through the spot you left.
          else if (e.type === 'dodged') at(this.lastSlot, pastTip(e.dir, r), FIGHT_FEEL.dodge.whiffMs);else if (e.type === 'death' && e.who === 'monster') this.diedAtMs = realMs;
        }

        /**
         * Where the striking limb is heading now: your guard if you hold that side, the spot you left if your dodge
         * beats it, else you (where you are: a dodge the wrong way or under a sweep is followed and caught).
         */;
        _proto.strikeEndFor = function strikeEndFor(f) {
          var w = f.monster.windup,
            p = f.player;
          if (p.dodge && w && (w.dodge === 'both' || w.dodge === p.dodge.side)) return 'dodge';
          if (p.dodge) return 'hit';
          if (w && p.block && p.block.dir === w.dir && w.kind !== 'unblockable') return 'guard';
          return 'hit';
        };
        _proto.update = function update(f, realMs, feel, extras) {
          if (feel === void 0) {
            feel = NO_FEEL;
          }
          if (extras === void 0) {
            extras = {
              roaring: false
            };
          }
          var g = this.g;
          g.clear();
          if (this.fg) this.fg.clear();
          var m = f.monster;
          var type = MONSTERS[m.typeId];
          var limbs = type.looks.limbs;
          var r = FIGHT_LAYOUT.bodyRadius;
          var frameMs = Math.max(0, Math.min(100, realMs - this.lastRealMs));
          this.playerShiftX = extras.playerShiftX || 0;
          this.lastRealMs = realMs;

          // Which limb strikes, and where its tip is. The others relax toward rest.
          var w = m.windup;
          var striking = null;
          var lean = {
            x: 0,
            y: 0
          };
          var leanIn = 0;
          var smear = null;
          for (var _iterator = _createForOfIteratorHelperLoose(slotsOf(limbs)), _step; !(_step = _iterator()).done;) {
            var s = _step.value;
            if (!this.tips[s]) this.tips[s] = _extends({}, restTip(s, realMs), {
              screen: false
            });
          }
          if (w) {
            var ph = windupPhase(w, f.timeMs, this.switchedAtMs);
            striking = strikeSlot(limbs, w.attackId, w.dir);
            this.lastSlot = striking;
            this.heldLimb = null;
            if (!this.tips[striking]) this.tips[striking] = _extends({}, restTip(striking, realMs), {
              screen: false
            });
            if (ph.phase === 'hold' && (!this.hold || this.hold.startMs !== ph.holdStartMs || this.hold.slot !== striking)) {
              this.hold = {
                startMs: ph.holdStartMs,
                slot: striking,
                from: this.bodyTip(this.tips[striking])
              };
            }
            if (ph.phase === 'hold') {
              this.tips[striking] = _extends({}, holdTip(this.hold ? this.hold.from : restTip(striking, realMs), w.dir, ph.p, r), {
                screen: false
              });
            } else {
              var end = this.strikeEndFor(f);
              var to = strikeEnd(end, w.dir, r, end === 'hit' ? this.playerShiftX : 0);
              this.tips[striking] = _extends({}, strikeTip(w.dir, ph.p, r, to), {
                screen: true
              });
              var c = tellColor(w.kind, false);
              smear = {
                from: strikeTip(w.dir, Math.max(0, ph.p - 0.35), r, to),
                to: this.tips[striking],
                color: rgba(c[0], c[1], c[2], 120)
              };
            }
            lean = bodyLean(w.dir, ph.phase, ph.p);
            leanIn = windupLean(ph.phase, ph.p);
          } else {
            this.hold = null;
          }
          var stag = m.phase === 'staggered';
          var held = this.heldLimb && realMs < this.heldLimb.untilMs ? this.heldLimb : null;

          // Depth: the wind-up leans in, your hit pushes it away, a stagger rocks it back, death throws it back.
          var dead = this.diedAtMs !== null ? Math.min(1, (realMs - this.diedAtMs) / FM.deathMs) : 0;
          // A perfect dodge leaves it open: it overreached, so it is drawn leaning in (nearer) instead of rocked back.
          var exposed = stag && m.staggerReason === 'dodge';
          var z = FIGHT_SCENE.monsterZ - leanIn + feel.away + (stag ? exposed ? -STAGGER_BACK_M : STAGGER_BACK_M : 0) + DEATH_BACK_M * dead;
          var rest = project(FIGHT_SCENE, {
            x: 0,
            y: 0,
            z: FIGHT_SCENE.monsterZ
          });
          var ground = project(FIGHT_SCENE, {
            x: 0,
            y: 0,
            z: z
          });
          var k = ground.scale / rest.scale;
          // Stagger: a slow dazed sway and a sag (in place of standing ready); idle: breathing.
          var sway = stag ? Math.sin(realMs / FM.dazeSwayMs * Math.PI * 2) * FM.dazeSwayPx : 0;
          var bob = stag ? -FM.dazeSagPx : w ? 0 : Math.sin(realMs / FM.breatheMs * Math.PI * 2) * FM.breathePx;
          var sx = feel.scaleX * k,
            sy = feel.scaleY * k,
            alpha = 255;
          if (extras.roaring) {
            var sw = 1 + FM.roarSwell * (0.5 + 0.5 * Math.sin(realMs / 70));
            sx *= sw;
            sy *= sw;
          }
          // Death: it collapses onto the floor (squashed toward its feet), falls back and fades.
          if (dead > 0) {
            sy *= 1 - 0.6 * dead;
            sx *= 1 + 0.15 * dead;
            alpha = 255 * (1 - dead * dead);
          }
          var hC = FIGHT_LAYOUT.monsterY - rest.y;
          this.T = {
            x: FIGHT_LAYOUT.monsterX + feel.offset.x,
            y: ground.y,
            sx: sx,
            sy: sy,
            bx: sway + lean.x,
            by: hC + bob + lean.y
          };
          for (var _i = 0, _arr = [this.node, this.front]; _i < _arr.length; _i++) {
            var n = _arr[_i];
            if (n) {
              n.setPosition(this.T.x, this.T.y, 0);
              n.setScale(sx, sy, 1);
            }
          }
          this.opacity.opacity = Math.round(Math.max(0, alpha));
          if (this.frontOpacity) this.frontOpacity.opacity = Math.round(Math.max(0, alpha));

          // Idle limbs (and a limb that has done striking) relax back to rest, on the body.
          var share = relaxShare(frameMs);
          for (var _iterator2 = _createForOfIteratorHelperLoose(slotsOf(limbs)), _step2; !(_step2 = _iterator2()).done;) {
            var _s = _step2.value;
            if (_s === striking) continue;
            if (held && held.slot === _s) {
              this.tips[_s] = _extends({}, held.at, {
                screen: true
              });
              continue;
            }
            var t = this.bodyTip(this.tips[_s]),
              _to = stag ? _extends({}, this.dazedTip(_s, realMs), {
                d: 1
              }) : restTip(_s, realMs);
            this.tips[_s] = {
              x: t.x + (_to.x - t.x) * share,
              y: t.y + (_to.y - t.y) * share,
              d: t.d + (_to.d - t.d) * share,
              screen: false
            };
          }
          this.flingNow = feel.fling;
          var x = this.T.bx,
            y = this.T.by;
          var body = this.flashed(this.bodyColor(type, f), feel.flash);
          var limbCol = shade(body, 0.8);
          this.drawShadow(g, type, x, r, dead);
          this.drawLegs(g, type, x, y, r, body);
          // Tail and the limbs that are not striking go behind the body; the striking one in front of everything.
          var slots = slotsOf(limbs);
          var front = this.fg || g;
          var outward = function outward(s) {
            return s !== striking && !(held && held.slot === s);
          };
          for (var _iterator3 = _createForOfIteratorHelperLoose(slots), _step3; !(_step3 = _iterator3()).done;) {
            var _s2 = _step3.value;
            if (_s2 === 'tail' && outward(_s2)) this.drawLimb(g, _s2, limbs, x, y, r, limbCol, body, false);
          }
          this.drawBody(g, type, x, y, r, body);
          for (var _iterator4 = _createForOfIteratorHelperLoose(slots), _step4; !(_step4 = _iterator4()).done;) {
            var _s3 = _step4.value;
            if (_s3 !== 'tail' && outward(_s3)) this.drawLimb(g, _s3, limbs, x, y, r, limbCol, body, false);
          }
          if (smear) this.drawSmear(front, smear, x, y, r);
          if (striking) this.drawLimb(front, striking, limbs, x, y, r, limbCol, body, true);
          if (held) this.drawLimb(front, held.slot, limbs, x, y, r, limbCol, body, false);
          this.drawEyes(g, f, x, y, r);
          if (exposed) this.drawExposed(g, x, y, r, realMs);else if (stag) this.drawDizzy(g, x, y, r, realMs);
          if (extras.roaring) this.drawRoar(g, x, y, r, realMs);
        }

        /** A tip in body coordinates (radii from the body centre), whatever it was stored as. */;
        _proto.bodyTip = function bodyTip(t) {
          if (!t.screen) return {
            x: t.x,
            y: t.y,
            d: t.d
          };
          var T = this.T,
            r = FIGHT_LAYOUT.bodyRadius;
          var lx = (FIGHT_LAYOUT.monsterX + t.x * r - T.x) / T.sx,
            ly = (FIGHT_LAYOUT.monsterY + t.y * r - T.y) / T.sy;
          return {
            x: (lx - T.bx) / r,
            y: (ly - T.by) / r,
            d: t.d / Math.max(0.01, T.sx)
          };
        }

        /** A tip in node coordinates, and the size factor to draw its end at (node scale already applies). */;
        _proto.nodeTip = function nodeTip(t, bx, by, r) {
          if (!t.screen) return {
            x: bx + t.x * r,
            y: by + t.y * r,
            d: t.d
          };
          var T = this.T;
          return {
            x: (FIGHT_LAYOUT.monsterX + t.x * r - T.x) / T.sx,
            y: (FIGHT_LAYOUT.monsterY + t.y * r - T.y) / T.sy,
            d: t.d / Math.max(0.01, T.sx)
          };
        }

        /** The strike's motion smear: a see-through band from where the tip was a moment ago to where it is, widening as it nears. */;
        _proto.drawSmear = function drawSmear(g, s, bx, by, r) {
          var a = this.nodeTip(_extends({}, s.from, {
              screen: true
            }), bx, by, r),
            b = this.nodeTip(_extends({}, s.to, {
              screen: true
            }), bx, by, r);
          var len = Math.hypot(b.x - a.x, b.y - a.y);
          if (len < 2) return;
          var nx = -(b.y - a.y) / len,
            ny = (b.x - a.x) / len;
          var wa = r * 0.06 * a.d,
            wb = r * 0.22 * b.d;
          g.fillColor = s.color;
          g.moveTo(a.x + nx * wa, a.y + ny * wa);
          g.lineTo(b.x + nx * wb, b.y + ny * wb);
          g.lineTo(b.x - nx * wb, b.y - ny * wb);
          g.lineTo(a.x - nx * wa, a.y - ny * wa);
          g.close();
          g.fill();
        }

        /** The contact shadow on the floor under the feet (fainter and smaller under a hovering body). */;
        _proto.drawShadow = function drawShadow(g, type, x, r, dead) {
          var hover = HOVER[type.looks.shape];
          var c = FIGHT_SCENE.colors.shadow;
          for (var i = 0; i < 3; i++) {
            g.fillColor = rgba(c[0], c[1], c[2], Math.round((hover ? 45 : 70) * (1 - dead * 0.5) * (1 - i * 0.25)));
            var w = r * (hover ? 0.6 : 0.95) * (1 + i * 0.18),
              h = r * (hover ? 0.13 : 0.2) * (1 + i * 0.18);
            g.ellipse(x * 0.4, 0, w, h);
            g.fill();
          }
        }

        /** What stands the body on the floor: legs, haunches, a coil; nothing for a hovering body. Ground = local y 0. */;
        _proto.drawLegs = function drawLegs(g, type, x, y, r, body) {
          var dark = shade(body, 0.55),
            mid = shade(body, 0.72);
          var leg = function leg(hx, hy, fx, width, knee) {
            if (knee === void 0) {
              knee = 0;
            }
            g.strokeColor = mid;
            g.lineWidth = width;
            g.moveTo(x + hx, y + hy);
            g.quadraticCurveTo(x + (hx + fx) / 2 + knee, (y + hy) / 2, x + fx, width * 0.3);
            g.stroke();
            g.fillColor = dark;
            g.ellipse(x + fx + Math.sign(fx || 1) * width * 0.25, width * 0.22, width * 0.75, width * 0.3);
            g.fill();
          };
          switch (type.looks.shape) {
            case 'bat':
            case 'wraith':
              break;
            case 'golem':
              g.fillColor = mid;
              for (var _i2 = 0, _arr2 = [-1, 1]; _i2 < _arr2.length; _i2++) {
                var s = _arr2[_i2];
                g.roundRect(x + s * r * 0.45 - r * 0.22, 0, r * 0.44, y - r * 0.7, 10);
                g.fill();
              }
              g.fillColor = dark;
              for (var _i3 = 0, _arr3 = [-1, 1]; _i3 < _arr3.length; _i3++) {
                var _s4 = _arr3[_i3];
                g.roundRect(x + _s4 * r * 0.45 - r * 0.28, 0, r * 0.56, r * 0.2, 8);
                g.fill();
              }
              break;
            case 'knight':
            case 'warden':
              for (var _i4 = 0, _arr4 = [-1, 1]; _i4 < _arr4.length; _i4++) {
                var _s5 = _arr4[_i4];
                leg(_s5 * r * 0.3, -r * 0.75, _s5 * r * 0.4, r * 0.24, _s5 * r * 0.05);
              }
              break;
            case 'goblin':
              for (var _i5 = 0, _arr5 = [-1, 1]; _i5 < _arr5.length; _i5++) {
                var _s6 = _arr5[_i5];
                leg(_s6 * r * 0.3, -r * 0.6, _s6 * r * 0.45, r * 0.18, _s6 * r * 0.12);
              }
              break;
            case 'toad':
              // Folded frog legs: big haunches on the floor at both sides.
              for (var _i6 = 0, _arr6 = [-1, 1]; _i6 < _arr6.length; _i6++) {
                var _s7 = _arr6[_i6];
                g.fillColor = mid;
                g.ellipse(x + _s7 * r * 0.75, r * 0.35, r * 0.42, r * 0.35);
                g.fill();
                g.strokeColor = mid;
                g.lineWidth = r * 0.22;
                g.moveTo(x + _s7 * r * 0.55, y - r * 0.6);
                g.lineTo(x + _s7 * r * 0.75, r * 0.4);
                g.stroke();
                g.fillColor = dark;
                g.ellipse(x + _s7 * r * 0.95, r * 0.05, r * 0.3, r * 0.1);
                g.fill();
              }
              break;
            case 'spider':
              // Its standing legs reach the floor.
              g.strokeColor = mid;
              g.lineWidth = 7;
              for (var _i7 = 0, _arr7 = [-1, 1]; _i7 < _arr7.length; _i7++) {
                var _s8 = _arr7[_i7];
                for (var i = 0; i < 3; i++) {
                  var ky = y + r * (0.2 - i * 0.25),
                    kx = x + _s8 * r * (1.0 + 0.15 * i);
                  g.moveTo(x + _s8 * r * 0.35, y - r * 0.1 * i);
                  g.lineTo(kx, ky + r * 0.3);
                  g.lineTo(x + _s8 * r * (1.2 + 0.25 * i), 0);
                }
              }
              g.stroke();
              break;
            case 'serpent':
              // Coils on the floor under the raised body.
              g.fillColor = dark;
              g.ellipse(x, r * 0.22, r * 1.05, r * 0.3);
              g.fill();
              g.fillColor = mid;
              g.ellipse(x - r * 0.1, r * 0.45, r * 0.8, r * 0.26);
              g.fill();
              g.strokeColor = mid;
              g.lineWidth = r * 0.45;
              g.moveTo(x - r * 0.1, r * 0.5);
              g.quadraticCurveTo(x + r * 0.35, (y - r * 0.6) * 0.6, x, y - r * 0.6);
              g.stroke();
              break;
            default:
              // rat: reared up on its hind legs, a tail on the floor behind
              for (var _i8 = 0, _arr8 = [-1, 1]; _i8 < _arr8.length; _i8++) {
                var _s9 = _arr8[_i8];
                leg(_s9 * r * 0.4, -r * 0.55, _s9 * r * 0.5, r * 0.22, _s9 * r * 0.15);
              }
              g.strokeColor = dark;
              g.lineWidth = r * 0.07;
              g.moveTo(x + r * 0.2, y - r * 0.6);
              g.quadraticCurveTo(x + r * 1.0, r * 0.1, x + r * 1.4, r * 0.25);
              g.stroke();
          }
        }

        /** Staggered: the arms hang down and swing a little (dazed), instead of standing ready. */;
        _proto.dazedTip = function dazedTip(slot, realMs) {
          var h = FM.dazeHang,
            sw = Math.sin(realMs / FM.dazeSwayMs * Math.PI * 2) * 0.08;
          if (slot === 'left') return {
            x: -h.x + sw,
            y: h.y
          };
          if (slot === 'right') return {
            x: h.x + sw,
            y: h.y
          };
          return restTip(slot, realMs);
        }

        /** A colour pushed toward white by the hit flash (0..1). */;
        _proto.flashed = function flashed(c, k) {
          if (k <= 0) return c;
          var t = k * 0.85;
          return rgba(Math.round(c.r + (255 - c.r) * t), Math.round(c.g + (255 - c.g) * t), Math.round(c.b + (255 - c.b) * t));
        }

        /** Three little stars circling over the head while staggered. */;
        _proto.drawDizzy = function drawDizzy(g, x, y, r, realMs) {
          g.fillColor = rgba(255, 225, 90);
          for (var i = 0; i < 3; i++) {
            var a = realMs / 260 + i * Math.PI * 2 / 3;
            var px = x + Math.cos(a) * r * 0.6,
              py = y + r * 1.0 + Math.sin(a) * r * 0.16;
            var s = 7 + 2 * Math.sin(a);
            g.moveTo(px, py + s);
            g.lineTo(px + s * 0.3, py + s * 0.3);
            g.lineTo(px + s, py);
            g.lineTo(px + s * 0.3, py - s * 0.3);
            g.lineTo(px, py - s);
            g.lineTo(px - s * 0.3, py - s * 0.3);
            g.lineTo(px - s, py);
            g.lineTo(px - s * 0.3, py + s * 0.3);
            g.close();
            g.fill();
          }
        }

        /** Left open by your perfect dodge: a pulsing gold ring around the body (strike now). */;
        _proto.drawExposed = function drawExposed(g, x, y, r, realMs) {
          var pulse = 0.5 + 0.5 * Math.sin(realMs / 90);
          g.strokeColor = rgba(255, 215, 70, Math.round(140 + 100 * pulse));
          g.lineWidth = 5 + 3 * pulse;
          g.circle(x, y, r * (1.05 + 0.06 * pulse));
          g.stroke();
        }

        /** The boss roars: red rings spread out from the body, and shock rings run out over the floor from its feet. */;
        _proto.drawRoar = function drawRoar(g, x, y, r, realMs) {
          g.lineWidth = 6;
          for (var i = 0; i < 2; i++) {
            var t = (realMs / FM.roarRingMs + i / 2) % 1;
            g.strokeColor = rgba(230, 40, 50, Math.round(160 * (1 - t)));
            g.circle(x, y, r * (0.9 + 1.3 * t));
            g.stroke();
            g.strokeColor = rgba(230, 40, 50, Math.round(120 * (1 - t)));
            g.ellipse(x, 0, r * (0.9 + 2.2 * t), r * (0.2 + 0.5 * t));
            g.stroke();
          }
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
          if (f.monster.phase === 'staggered' && f.monster.staggerReason !== 'dodge') return rgba(150, 110, 190);
          // A boss in a later stage turns redder.
          if (f.monster.stage > 0) return rgba(Math.min(255, cr + 90), Math.max(0, cg - 30), Math.max(0, cb - 30));
          return rgba(cr, cg, cb);
        }

        /**
         * The body with simple shading so it reads as a body, not a flat icon: the shape in a dark tone, the same shape
         * a little smaller and higher in its own colour (a darker underside and rim), and a soft light patch on top.
         */;
        _proto.drawBody = function drawBody(g, type, x, y, r, body) {
          this.drawShape(g, type, x, y, r, shade(body, 0.5));
          this.drawShape(g, type, x, y + r * 0.07, r * 0.92, body);
          var lit = toward(body, 255, 0.35, 110);
          g.fillColor = lit;
          g.ellipse(x - r * 0.12, y + r * 0.42, r * 0.42, r * 0.17);
          g.fill();
          g.fillColor = toward(body, 255, 0.5, 70);
          g.ellipse(x - r * 0.2, y + r * 0.48, r * 0.18, r * 0.07);
          g.fill();
        };
        _proto.drawShape = function drawShape(g, type, x, y, r, body) {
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
              for (var _i9 = 0, _arr9 = [-1, 1]; _i9 < _arr9.length; _i9++) {
                var sx = _arr9[_i9];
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
          if (m.phase === 'staggered' && m.staggerReason !== 'dodge') {
            // Crosses while staggered.
            g.strokeColor = rgba(30, 20, 40);
            g.lineWidth = 5;
            for (var _i10 = 0, _arr10 = [-ex, ex]; _i10 < _arr10.length; _i10++) {
              var sx = _arr10[_i10];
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
          var root = limbRoot(slot);
          var t0 = this.tips[slot];
          if (!t0) return;
          // A hit flings the idle arms up and out for a moment.
          var fl = !striking && !t0.screen && (slot === 'left' || slot === 'right') ? this.flingNow * FM.fling : 0;
          var at = this.nodeTip(_extends({}, t0, {
            x: t0.x + (slot === 'left' ? -1 : 1) * fl * 0.6,
            y: t0.y + fl
          }), x, y, r);
          // d: how much bigger the hand end is drawn (it comes at the camera, or is drawn back in the hold).
          var d = at.d,
            rt = r * d;
          var sx = x + root.x * r,
            sy = y + root.y * r;
          var hx = at.x,
            hy = at.y;
          var side = slot === 'left' ? -1 : 1;
          // Elbow: halfway, pushed outward and down a little (the prototype's bend).
          var ex = (sx + hx) / 2 + side * r * 0.18,
            ey = (sy + hy) / 2 - r * 0.1;
          var ang = Math.atan2(hy - ey, hx - ex);
          var hot = striking ? rgba(255, 222, 222) : BONE;

          // An arm (or neck, tongue) from the root to the hand, thicker toward a hand that is near the camera,
          // lit on its upper edge.
          var arm = function arm(width, color) {
            if (Math.abs(d - 1) < 0.08) {
              g.strokeColor = color;
              g.lineWidth = width;
              g.moveTo(sx, sy);
              g.quadraticCurveTo(ex, ey, hx, hy);
              g.stroke();
              return;
            }
            var n = 10,
              L1 = [],
              R1 = [];
            for (var i = 0; i <= n; i++) {
              var t = i / n,
                u = 1 - t;
              var px = u * u * sx + 2 * u * t * ex + t * t * hx,
                py = u * u * sy + 2 * u * t * ey + t * t * hy;
              var tx = 2 * u * (ex - sx) + 2 * t * (hx - ex),
                ty = 2 * u * (ey - sy) + 2 * t * (hy - ey);
              var tl = Math.hypot(tx, ty) || 1;
              var hw = width * (1 + (d - 1) * t * t) / 2;
              L1.push({
                x: px - ty / tl * hw,
                y: py + tx / tl * hw
              });
              R1.push({
                x: px + ty / tl * hw,
                y: py - tx / tl * hw
              });
            }
            g.fillColor = color;
            g.moveTo(L1[0].x, L1[0].y);
            for (var _i11 = 0, _L = L1; _i11 < _L.length; _i11++) {
              var q = _L[_i11];
              g.lineTo(q.x, q.y);
            }
            for (var _i12 = R1.length - 1; _i12 >= 0; _i12--) g.lineTo(R1[_i12].x, R1[_i12].y);
            g.close();
            g.fill();
            g.circle(hx, hy, width * d / 2);
            g.fill();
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
          var along = function along(dist) {
            return {
              x: hx + Math.cos(ang) * dist,
              y: hy + Math.sin(ang) * dist
            };
          };
          switch (kind) {
            case 'claws':
              arm(r * 0.2, armCol);
              fan(3, rt * 0.3, 0.45, 5 * d, hot);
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
                fan(1, rt * 0.18, 0, 4 * d, hot);
                break;
              }
            case 'blade':
              {
                arm(r * 0.2, armCol);
                var t = along(rt * 0.85);
                g.strokeColor = STEEL;
                g.lineWidth = 7 * d;
                g.moveTo(hx, hy);
                g.lineTo(t.x, t.y);
                g.stroke();
                g.strokeColor = WOOD;
                g.lineWidth = 7 * d;
                g.moveTo(hx - Math.sin(ang) * rt * 0.13, hy + Math.cos(ang) * rt * 0.13);
                g.lineTo(hx + Math.sin(ang) * rt * 0.13, hy - Math.cos(ang) * rt * 0.13);
                g.stroke();
                break;
              }
            case 'shield':
              arm(r * 0.2, armCol);
              g.fillColor = rgba(120, 85, 45);
              g.strokeColor = rgba(185, 190, 200);
              g.lineWidth = 5 * d;
              g.circle(hx, hy, rt * 0.36);
              g.fill();
              g.stroke();
              g.fillColor = rgba(185, 190, 200);
              g.circle(hx, hy, rt * 0.09);
              g.fill();
              break;
            case 'foot':
              arm(r * 0.22, armCol);
              fan(3, rt * 0.22, 0.6, 6 * d, striking ? hot : rgba(Math.min(255, body.r + 40), Math.min(255, body.g + 40), body.b));
              break;
            case 'tongue':
              if (Math.hypot(hx - sx, hy - sy) < r * 0.08) break; // rolled up in the mouth
              arm(r * 0.09, rgba(230, 110, 140));
              g.fillColor = rgba(240, 130, 160);
              g.circle(hx, hy, rt * 0.12);
              g.fill();
              break;
            case 'leg':
              {
                // A long jointed leg: knee out and up, a sharp tip.
                var kx = (sx + hx) / 2 + side * rt * 0.35,
                  ky = Math.max(sy, hy) + rt * 0.35;
                g.strokeColor = armCol;
                g.lineWidth = r * 0.09;
                g.moveTo(sx, sy);
                g.lineTo(kx, ky);
                g.lineTo(hx, hy);
                g.stroke();
                var a = Math.atan2(hy - ky, hx - kx);
                g.strokeColor = hot;
                g.lineWidth = 4 * d;
                g.moveTo(hx, hy);
                g.lineTo(hx + Math.cos(a) * rt * 0.22, hy + Math.sin(a) * rt * 0.22);
                g.stroke();
                break;
              }
            case 'fist':
              arm(r * 0.26, armCol);
              g.fillColor = rgba(Math.round(armCol.r * 0.85), Math.round(armCol.g * 0.85), Math.round(armCol.b * 0.85));
              g.circle(hx, hy, rt * 0.25);
              g.fill();
              if (striking) {
                g.strokeColor = rgba(255, 222, 222, 180);
                g.lineWidth = 3 * d;
                g.circle(hx, hy, rt * 0.25);
                g.stroke();
              }
              break;
            case 'sword':
              {
                arm(r * 0.2, armCol);
                var _t = along(rt * 1.2);
                g.strokeColor = STEEL;
                g.lineWidth = 6 * d;
                g.moveTo(hx, hy);
                g.lineTo(_t.x, _t.y);
                g.stroke();
                g.strokeColor = GOLDEN;
                g.lineWidth = 8 * d;
                g.moveTo(hx - Math.sin(ang) * rt * 0.17, hy + Math.cos(ang) * rt * 0.17);
                g.lineTo(hx + Math.sin(ang) * rt * 0.17, hy - Math.cos(ang) * rt * 0.17);
                g.stroke();
                break;
              }
            case 'fangs':
              {
                // The serpent's neck and head: the head travels, the neck follows.
                arm(r * 0.3, body);
                g.fillColor = rgba(Math.round(body.r * 0.85), Math.round(body.g * 0.85), Math.round(body.b * 0.85));
                g.circle(hx, hy, rt * 0.27);
                g.fill();
                g.fillColor = BONE;
                for (var _i13 = 0, _arr11 = [-0.35, 0.35]; _i13 < _arr11.length; _i13++) {
                  var o = _arr11[_i13];
                  var bx = hx + Math.cos(ang + o) * rt * 0.2,
                    by = hy + Math.sin(ang + o) * rt * 0.2;
                  g.moveTo(bx - Math.sin(ang) * 4, by + Math.cos(ang) * 4);
                  g.lineTo(bx + Math.sin(ang) * 4, by - Math.cos(ang) * 4);
                  g.lineTo(bx + Math.cos(ang) * rt * 0.2, by + Math.sin(ang) * rt * 0.2);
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
                  g.circle(hx, hy, rt * 0.07);
                  g.fill();
                }
                break;
              }
            case 'hand':
              arm(r * 0.11, rgba(armCol.r, armCol.g, armCol.b, 220));
              fan(4, rt * 0.42, 0.55, 3 * d, rgba(225, 215, 255, 220));
              break;
            case 'halberd':
              {
                arm(r * 0.22, armCol);
                // A long pole through the hand, an axe blade and a spike at the far end.
                var back = along(-rt * 0.45),
                  front = along(rt * 1.3);
                g.strokeColor = WOOD;
                g.lineWidth = 8 * d;
                g.moveTo(back.x, back.y);
                g.lineTo(front.x, front.y);
                g.stroke();
                var nx = -Math.sin(ang),
                  ny = Math.cos(ang);
                var b0 = along(rt * 0.85),
                  b1 = along(rt * 1.2);
                g.fillColor = rgba(185, 188, 198);
                g.moveTo(b0.x, b0.y);
                g.quadraticCurveTo(b0.x + nx * rt * 0.55, b0.y + ny * rt * 0.55, b1.x + nx * rt * 0.5, b1.y + ny * rt * 0.5);
                g.lineTo(b1.x, b1.y);
                g.close();
                g.fill();
                var tipPt = along(rt * 1.55);
                g.strokeColor = STEEL;
                g.lineWidth = 5 * d;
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
  var _createForOfIteratorHelperLoose, cclegacy, DODGE, MONSTER_TIMING, MONSTERS, nextRandom, pick, nextInt;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      DODGE = module.DODGE;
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
        attackHoldMs: attackHoldMs,
        checkStage: checkStage,
        currentStage: currentStage,
        dodgeClassOf: dodgeClassOf,
        feintSwitch: feintSwitch,
        fightGapMs: fightGapMs,
        fightHoldMs: fightHoldMs,
        fightPerfectMs: fightPerfectMs,
        gapEnd: gapEnd,
        gapMiddle: gapMiddle,
        levelGapMs: levelGapMs,
        levelHoldMs: levelHoldMs,
        levelPerfectMs: levelPerfectMs,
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

      /**
       * Which dodge beats this attack when it strikes from `dir` (types.ts DodgeClass): a counter-only attack and a
       * sweep never; a fixed class as set; by default from the side (data/combat.ts DODGE.byDir).
       */
      function dodgeClassOf(a, dir) {
        if (a.kind === 'counterOnly') return 'none';
        var d = a.dodge === undefined ? 'byDir' : a.dodge;
        if (d === 'sweep') return 'none';
        if (d === 'byDir') return DODGE.byDir[dir];
        return d;
      }

      /** A time from a level table (data/combat.ts MONSTER_TIMING): through its points, the same factor per level in
       * between, the last factor past the last point. */
      function levelCurveMs(pts, level) {
        if (level <= pts[0].level) return pts[0].ms;
        for (var i = 1; i < pts.length; i++) {
          var a = pts[i - 1];
          var b = pts[i];
          if (level <= b.level || i === pts.length - 1) {
            var perLevel = Math.pow(b.ms / a.ms, 1 / (b.level - a.level));
            return a.ms * Math.pow(perLevel, level - a.level);
          }
        }
        return pts[pts.length - 1].ms;
      }

      /** Strike gap of a monster level (untuned): the gap table. */
      function levelGapMs(level) {
        return levelCurveMs(MONSTER_TIMING.gapAnchors, level);
      }

      /** Hold (the tell) of a monster level (untuned): the hold table, never under holdMinMs. */
      function levelHoldMs(level) {
        return Math.max(MONSTER_TIMING.holdMinMs, levelCurveMs(MONSTER_TIMING.holdAnchors, level));
      }

      /** This fight's hold at the monster's level: the tuning's level-1 hold, scaled along the hold table. */
      function fightHoldMs(f) {
        return f.tuning.monsterHoldLv1Ms * levelHoldMs(f.monster.level) / levelHoldMs(1);
      }

      /** This fight's gap at the monster's level: the tuning's level-1 gap, scaled along the gap table. */
      function fightGapMs(f) {
        return f.tuning.monsterGapLv1Ms * levelGapMs(f.monster.level) / levelGapMs(1);
      }

      /** Perfect-counter window of a monster level (untuned): the table, never under perfectMinMs. */
      function levelPerfectMs(level) {
        return Math.max(MONSTER_TIMING.perfectMinMs, levelCurveMs(MONSTER_TIMING.perfectAnchors, level));
      }

      /** One pose's hold of this attack in this fight (the level's hold x the attack's holdScale x the wind-up scale). */
      function attackHoldMs(f, a) {
        return Math.max(0, Math.round(fightHoldMs(f) * (a.holdScale === undefined ? 1 : a.holdScale) * f.tuning.monsterWindupScale));
      }

      /** This fight's perfect-counter window (the last part of a pose's hold): the tuning's level-1 window along the
       * table, x the wind-up scale, never longer than `holdMs`. */
      function fightPerfectMs(f, holdMs) {
        var ms = f.tuning.counterPerfectLv1Ms * levelPerfectMs(f.monster.level) / levelPerfectMs(1) * f.tuning.monsterWindupScale;
        return Math.max(0, Math.min(holdMs, Math.round(ms)));
      }

      /** The gap after an attack (or at the start): recover until its middle, then idle until its end. */
      function startGap(f) {
        var m = f.monster;
        var st = currentStage(f);
        var gap = fightGapMs(f) * st.gapScale;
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

      /**
       * The end of the gap: the next attack starts. A scripted fight (createFight `script`) takes the next scripted
       * attack from its side instead of a random one; an empty script never attacks (another gap).
       */
      function gapEnd(f, events) {
        var s = f.monster.script;
        if (s) {
          if (s.attacks.length === 0) return startGap(f);
          var next = s.attacks[s.next % s.attacks.length];
          s.next++;
          return startAttack(f, attackById(currentStage(f), next.attackId), false, events, next.dir);
        }
        startAttack(f, pickAttack(f), false, events);
      }

      /**
       * Winds up an attack now: hold (twice for a feint, on two sides), then strike; the hit lands at the end.
       * `dir`: the side to strike from (a scripted attack); missing = a random one of the attack's sides.
       */
      function startAttack(f, a, riposte, events, dir) {
        var m = f.monster;
        var now = f.timeMs;
        var scale = f.tuning.monsterWindupScale;
        var hold = attackHoldMs(f, a);
        var strike = Math.max(1, Math.round(f.tuning.monsterStrikeMs * (a.strikeScale === undefined ? 1 : a.strikeScale) * scale));
        var side = dir !== undefined ? dir : pick(f, a.dirs);
        var feint = !!a.feintChance && a.dirs.length > 1 && nextRandom(f) < a.feintChance;
        var strikeAtMs = now + (feint ? 2 * hold : hold);
        var hitAtMs = strikeAtMs + strike;
        m.phase = 'windup';
        m.phaseUntilMs = hitAtMs;
        var dodge = dodgeClassOf(a, side);
        m.windup = {
          attackId: a.id,
          dir: side,
          kind: a.kind,
          dodge: dodge,
          startedAtMs: now,
          feintAtMs: feint ? now + hold : null,
          strikeAtMs: strikeAtMs,
          hitAtMs: hitAtMs,
          counterSpent: false,
          countered: false
        };
        if (a.guardDuring) setGuard(f, a.guardDuring, 'attack', events);
        events.push({
          type: 'windupStart',
          atMs: now,
          dir: side,
          hitAtMs: hitAtMs,
          strikeAtMs: strikeAtMs,
          kind: a.kind,
          attackId: a.id,
          riposte: riposte,
          dodge: dodge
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
        w.dodge = dodgeClassOf(a, w.dir);
        w.feintAtMs = null;
        events.push({
          type: 'windupFeint',
          atMs: f.timeMs,
          from: from,
          dir: w.dir,
          dodge: w.dodge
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

      /** After an attack has landed (not countered): the next hit of its string, or the gap. */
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
            // m.guard already has any running guard strip taken out: rebuild the guard it would hold without the
            // strip (its set plus sides it added earlier), add the side, and strip once (a second strip on the
            // stripped guard took out more sides than the skill's).
            var base = naturalGuard(f);
            for (var _iterator5 = _createForOfIteratorHelperLoose(m.guard), _step5; !(_step5 = _iterator5()).done;) {
              var g = _step5.value;
              if (base.indexOf(g) < 0) base.push(g);
            }
            base.push(input);
            setGuard(f, base, 'read', events);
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
        m.staggerReason = null;
        m.stage = next;
        m.guardSetIndex = 0;
        m.repeat = null;
        var st = type.stages[next];
        events.push({
          type: 'stageChange',
          atMs: f.timeMs,
          stage: next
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
      cclegacy._RF.push({}, "3d82dML5+dHjq+4ycdFJ95x", "monsters", undefined); // Monsters of floors 1 to 10, one per floor (damage of floors 4 to 6 raised after the slower 2.5 s rhythm of
      // R-20261208-2216, measured with the bots: toad, spider and golem had become harmless); floor 10 is a boss with two stages. Names, looks (limbs too), attack sets,
      // guards, HP and damage are an agent's guesses until Eric sets them (outline v0.1 sections 3.2, 4 and 9).
      // Timing follows the hold and gap tables (data/combat.ts MONSTER_TIMING; Eric R-20261208-2216: longer reading
      // time, 2.5 s per attack at level 1). A slash along the attack's side during its hold counters it. Levels are the outline's "monster level = floor x 0.5" rounded up (a guess for floors
      // 1..10). Any `holdScale`, `strikeScale` or `gapScale` other than 1 deviates from the tables: marked
      // "deviation" below, for him to rule on. How to add a monster: docs/components/monsters/USE.md.
      // Dodge (Eric, R-20261208-2120): every attack is dodged by its side by default (data/combat.ts DODGE.byDir:
      // from the right -> dodge left, from the left -> dodge right, from above or below -> either side); an attack
      // marked `dodge: 'sweep'` is a wide sweep no dodge escapes (block or counter it). Which attacks are sweeps is an
      // agent's choice.
      // Names, descriptions, attack and stage names are in the text tables (core/data/text-en.ts, text-zh.ts) under
      // monster.<id>.name, .desc (lines split at \n), .attack.<attackId>, .stage.<index>: core/names.ts reads them.
      var STRAIGHT = ['N', 'E', 'S', 'W'];
      var DIAGONAL = ['NE', 'SE', 'SW', 'NW'];
      var ALL = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

      /** A stage with the quiet defaults (no riposte, no reading, fixed rhythm); each monster overrides. */
      function stage(s) {
        return _extends({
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
          floor: 1,
          level: 1,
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
          floor: 2,
          level: 1,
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
              weight: 3,
              dirs: DIAGONAL,
              damage: 11,
              kind: 'normal'
            }, {
              id: 'crossA',
              weight: 1,
              dirs: ['NE'],
              damage: 11,
              kind: 'normal',
              then: 'crossA2'
            }, {
              id: 'crossA2',
              weight: 0,
              dirs: ['SW'],
              damage: 11,
              kind: 'normal'
            }, {
              id: 'crossB',
              weight: 1,
              dirs: ['NW'],
              damage: 11,
              kind: 'normal',
              then: 'crossB2'
            }, {
              id: 'crossB2',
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
          floor: 3,
          level: 2,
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
              weight: 2,
              dirs: ['W', 'E', 'NW', 'NE'],
              damage: 12,
              kind: 'normal'
            }, {
              id: 'trickCut',
              weight: 2,
              dirs: ['W', 'E'],
              damage: 12,
              kind: 'normal',
              feintChance: 0.6
            }, {
              id: 'shieldBash',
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
          floor: 4,
          level: 2,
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
            // deviation: the slam holds its pose 1.3x as long (0.9 s), because it is the heavy attack.
            {
              id: 'slam',
              weight: 3,
              dirs: ['N', 'NW', 'NE'],
              damage: 14,
              kind: 'normal',
              holdScale: 1.3,
              blockCostScale: 1.5
            }, {
              id: 'spit',
              weight: 1,
              dirs: ['S', 'SW', 'SE'],
              damage: 12,
              kind: 'unblockable'
            }],
            guardSets: g(['C', 'N'], ['C', 'S'], ['C', 'W', 'E']),
            guardChangeChance: 0.4,
            readsRepeats: 3
          })]
        },
        tunnelSpider: {
          id: 'tunnelSpider',
          floor: 5,
          level: 3,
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
              weight: 2,
              dirs: ALL,
              damage: 14,
              kind: 'normal'
            }, {
              id: 'triple1',
              weight: 2,
              dirs: ALL,
              damage: 10,
              kind: 'normal',
              then: 'triple2'
            }, {
              id: 'triple2',
              weight: 0,
              dirs: ALL,
              damage: 10,
              kind: 'normal',
              then: 'triple3'
            },
            // agent: the third hit of the string is a leg sweep from a side or low (it was a third bite from any side).
            {
              id: 'triple3',
              weight: 0,
              dirs: ['W', 'E', 'SW', 'SE'],
              damage: 10,
              kind: 'normal',
              dodge: 'sweep'
            }, {
              id: 'web',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 16,
              kind: 'unblockable'
            }],
            guardSets: g(['NE', 'SE', 'SW', 'NW'], ['N', 'E', 'S', 'W']),
            guardMove: 'cycle',
            guardChangeChance: 0.7
          })]
        },
        stoneGolem: {
          id: 'stoneGolem',
          floor: 6,
          level: 3,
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
              weight: 2,
              dirs: ['N', 'NW', 'NE'],
              damage: 14,
              kind: 'normal',
              blockCostScale: 2
            },
            // agent: a wide arm sweep (it was a third of the punches): no dodge escapes it.
            {
              id: 'armSweep',
              weight: 1,
              dirs: ['W', 'E'],
              damage: 14,
              kind: 'normal',
              blockCostScale: 2,
              dodge: 'sweep'
            },
            // deviation: the slam holds 1.5x the table's pose (about 1 s): the opening the player is meant to use.
            {
              id: 'slam',
              weight: 1,
              dirs: ['N', 'S'],
              damage: 20,
              kind: 'unblockable',
              holdScale: 1.5,
              guardDuring: []
            }],
            guardSets: g(['N', 'NE', 'NW', 'C'], ['W', 'NW', 'SW', 'C'], ['E', 'NE', 'SE', 'C']),
            guardChangeChance: 0.4,
            staggerScale: 0.8
          })]
        },
        hollowKnight: {
          id: 'hollowKnight',
          floor: 7,
          level: 4,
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
              weight: 3,
              dirs: ALL,
              damage: 13,
              kind: 'normal',
              feintChance: 0.15
            }, {
              id: 'twinCut',
              weight: 2,
              dirs: ['W'],
              damage: 11,
              kind: 'normal',
              then: 'twinCut2'
            }, {
              id: 'twinCut2',
              weight: 0,
              dirs: ['E'],
              damage: 11,
              kind: 'normal'
            }, {
              id: 'pommel',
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
          floor: 8,
          level: 4,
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
              weight: 3,
              dirs: ['S', 'SW', 'SE'],
              damage: 36,
              kind: 'normal',
              feintChance: 0.2
            }, {
              id: 'coil',
              weight: 1,
              dirs: ['W', 'E'],
              damage: 14,
              kind: 'counterOnly'
            }],
            guardSets: g(['N', 'NE', 'NW'], ['N', 'C', 'NE'], ['N', 'C', 'NW']),
            guardChangeChance: 0.5,
            readsRepeats: 3
          })]
        },
        abyssWraith: {
          id: 'abyssWraith',
          floor: 9,
          level: 5,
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
              weight: 4,
              dirs: ALL,
              damage: 24,
              kind: 'normal',
              feintChance: 0.6
            }, {
              id: 'grasp',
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
          floor: 10,
          level: 5,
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
          // Damage lowered 20 % after the counter replaced the parry (R-20261208-2216): measured with the bots.
          maxHp: 1250,
          stages: [stage({
            attacks: [{
              id: 'sweep',
              weight: 3,
              dirs: ['W', 'E', 'SW', 'SE'],
              damage: 36,
              kind: 'normal',
              feintChance: 0.3,
              dodge: 'sweep'
            }, {
              id: 'thrust',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 47,
              kind: 'counterOnly'
            }, {
              id: 'pommel',
              weight: 0,
              dirs: ['N'],
              damage: 27,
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
            fromHpShare: 0.5,
            attacks: [{
              id: 'fury1',
              weight: 2,
              dirs: ALL,
              damage: 27,
              kind: 'normal',
              then: 'fury2'
            }, {
              id: 'fury2',
              weight: 0,
              dirs: ALL,
              damage: 27,
              kind: 'normal',
              then: 'fury3'
            }, {
              id: 'fury3',
              weight: 0,
              dirs: ALL,
              damage: 35,
              kind: 'normal'
            }, {
              id: 'sweep',
              weight: 2,
              dirs: ['W', 'E', 'SW', 'SE'],
              damage: 39,
              kind: 'normal',
              feintChance: 0.5,
              dodge: 'sweep'
            }, {
              id: 'quake',
              weight: 1,
              dirs: ['S', 'SW', 'SE'],
              damage: 53,
              kind: 'unblockable'
            }, {
              id: 'thrust',
              weight: 1,
              dirs: ['N', 'NE', 'NW'],
              damage: 53,
              kind: 'counterOnly'
            }, {
              id: 'pommel',
              weight: 0,
              dirs: ['N'],
              damage: 30,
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

      /** Monster ids in floor order (floor 1 first). Floor 0 (the training dummy) is not a floor. */
      var MONSTER_ORDER = exports('MONSTER_ORDER', Object.keys(MONSTERS).filter(function (id) {
        return MONSTERS[id].floor >= 1;
      }).sort(function (a, b) {
        return MONSTERS[a].floor - MONSTERS[b].floor;
      }));

      /**
       * The tutorial's training dummy (pages/tutorial): never on a floor (floor 0), never in the practice list. It
       * attacks only as the tutorial scripts it (createFight `script`): a plain swing, a purple (no block) and a
       * white (counter only) strike, a feinted swing, each 1 damage so a new player cannot lose. Its guard never moves: the top three
       * sides are covered (blue), the rest and the centre are open (yellow). All numbers are an agent's choice.
       */
      var TRAINING_DUMMY_ID = exports('TRAINING_DUMMY_ID', 'trainingDummy');
      MONSTERS[TRAINING_DUMMY_ID] = {
        id: TRAINING_DUMMY_ID,
        floor: 0,
        level: 1,
        looks: {
          shape: 'golem',
          color: [170, 140, 90],
          limbs: {
            left: 'fist',
            right: 'fist',
            mouth: null,
            tail: false,
            strikeWith: 'side'
          }
        },
        maxHp: 3000,
        stages: [stage({
          attacks: [{
            id: 'swing',
            weight: 1,
            dirs: ALL,
            damage: 1,
            kind: 'normal'
          }, {
            id: 'purple',
            weight: 0,
            dirs: ALL,
            damage: 1,
            kind: 'unblockable'
          },
          // A wide sweep: no dodge escapes it (block or counter); for the fight page's checks and later lessons.
          {
            id: 'sweep',
            weight: 0,
            dirs: ALL,
            damage: 1,
            kind: 'normal',
            dodge: 'sweep'
          }, {
            id: 'white',
            weight: 0,
            dirs: ALL,
            damage: 1,
            kind: 'counterOnly'
          },
          // Always a feint between the two straight sides (the tutorial's fake lesson).
          {
            id: 'feint',
            weight: 0,
            dirs: ['W', 'E'],
            damage: 1,
            kind: 'normal',
            feintChance: 1
          }],
          guardSets: g(['N', 'NE', 'NW']),
          guardChangeChance: 0
        })]
      };
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/names.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './i18n.ts', './gear2.ts', './skills.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, t, tLines, hasText, MATERIAL_COUNT, MATERIAL_FLOORS, SKILLS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
      tLines = module.tLines;
      hasText = module.hasText;
    }, function (module) {
      MATERIAL_COUNT = module.MATERIAL_COUNT;
      MATERIAL_FLOORS = module.MATERIAL_FLOORS;
    }, function (module) {
      SKILLS = module.SKILLS;
    }],
    execute: function () {
      exports({
        attackName: attackName,
        gearStatName: gearStatName,
        genderName: genderName,
        itemName: itemName,
        monsterDescription: monsterDescription,
        monsterName: monsterName,
        perkName: perkName,
        raceName: raceName,
        racePerk: racePerk,
        raceStyle: raceStyle,
        raceWeakness: raceWeakness,
        rarityName: rarityName,
        roman: roman,
        skillCombo: skillCombo,
        skillEffect: skillEffect,
        skillName: skillName,
        skillUpgrade: skillUpgrade,
        slotName: slotName,
        stageName: stageName,
        statShort: statShort,
        tieredMonsterName: tieredMonsterName,
        traitName: traitName,
        traitText: traitText,
        zoneDebuff: zoneDebuff,
        zoneName: zoneName
      });
      cclegacy._RF.push({}, "e2b73B+et9B2JYmhB++nvpA", "names", undefined);
      /** The arrow of each input, as the outline writes combos (centre tap = ●). */
      var INPUT_ARROWS = exports('INPUT_ARROWS', {
        N: '↑',
        NE: '↗',
        E: '→',
        SE: '↘',
        S: '↓',
        SW: '↙',
        W: '←',
        NW: '↖',
        C: '●'
      });
      var ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      /** 1..39 as Roman numerals (tiers go to 25). */
      function roman(n) {
        var out = '';
        var left = Math.max(1, Math.floor(n));
        for (var _iterator = _createForOfIteratorHelperLoose(ROMAN), _step; !(_step = _iterator()).done;) {
          var _step$value = _step.value,
            v = _step$value[0],
            s = _step$value[1];
          while (left >= v) {
            out += s;
            left -= v;
          }
        }
        return out;
      }

      // ---- monsters ----

      function monsterName(id) {
        return t('monster.' + id + '.name');
      }

      /** The monster's name with its tier from tier 2 ("Moss Rat II"). */
      function tieredMonsterName(id, tier) {
        return tier > 1 ? t('monster.tiered', {
          name: monsterName(id),
          tier: roman(tier)
        }) : monsterName(id);
      }

      /** Its 2 to 4 lines: how it fights and how to beat it. */
      function monsterDescription(id) {
        return tLines('monster.' + id + '.desc');
      }
      function attackName(monsterId, attackId) {
        return t('monster.' + monsterId + '.attack.' + attackId);
      }

      /** A boss stage's name ("Enraged"), '' for a stage without one. */
      function stageName(monsterId, stage) {
        var k = 'monster.' + monsterId + '.stage.' + stage;
        return hasText(k) ? t(k) : '';
      }

      // ---- the character ----

      function raceName(id) {
        return t('race.' + id + '.name');
      }
      function racePerk(id) {
        return t('race.' + id + '.perk');
      }
      function raceWeakness(id) {
        return t('race.' + id + '.weakness');
      }
      function raceStyle(id) {
        return t('race.' + id + '.style');
      }
      function genderName(g) {
        return t('gender.' + g);
      }
      /** "STR", "AGI" ... in English; the stat's short name in another language. */
      function statShort(id) {
        return t('stat.' + id);
      }
      function skillName(id) {
        return t('skill.' + id + '.name');
      }
      function skillEffect(id) {
        return t('skill.' + id + '.effect');
      }
      function skillUpgrade(id) {
        return t('skill.' + id + '.upgrade');
      }
      /** The skill's three inputs as arrows ("← → ↓"), from data/skills.ts. */
      function skillCombo(id) {
        var k = SKILLS.find(function (s) {
          return s.id === id;
        });
        return k ? k.combo.map(function (i) {
          return INPUT_ARROWS[i];
        }).join(' ') : '';
      }
      function perkName(id) {
        return t('perk.' + id + '.name');
      }

      // ---- the Abyss ----

      function zoneName(id) {
        return t('zone.' + id + '.name');
      }
      function zoneDebuff(id) {
        return t('zone.' + id + '.debuff');
      }
      function traitName(id) {
        return t('trait.' + id + '.name');
      }
      function traitText(id) {
        return t('trait.' + id + '.text');
      }

      // ---- gear ----

      function rarityName(r) {
        return t('gear.rarity.' + r);
      }
      /** "Weapon", "Armor" ... (the slot). */
      function slotName(s) {
        return t('gear.slot.' + s);
      }
      function gearStatName(s) {
        return t('gear.stat.' + s);
      }

      /** "Rusty Sword +2": the material word of the item level's zone, the slot's item word, the upgrade. */
      function itemName(slot, level, upgrade) {
        var zone = Math.min(MATERIAL_COUNT - 1, Math.floor((Math.max(1, level) - 1) / MATERIAL_FLOORS));
        var name = t('gear.itemName', {
          material: t('gear.material.' + zone),
          item: t('gear.item.' + slot)
        });
        return upgrade > 0 ? t('gear.upgraded', {
          name: name,
          n: upgrade
        }) : name;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/pause-menu.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './hit.ts', './i18n.ts'], function (exports) {
  var _createClass, _extends, cclegacy, Color, Node, Layers, UITransform, Graphics, makeLabel, inside, t;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
      _extends = module.extends;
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
      inside = module.inside;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      cclegacy._RF.push({}, "8be622X6EVFq4cmrVXp0OV6", "pause-menu", undefined);

      /** Layout in design pixels (centre origin, y up). Agent's choices: under Tune, clear of the monster's HP bar. */
      var PAUSE_LAYOUT = exports('PAUSE_LAYOUT', {
        button: {
          x: -305,
          y: 548,
          w: 116,
          h: 48
        },
        titleY: 260,
        firstY: 110,
        rowGap: 130,
        itemW: 480,
        itemH: 104,
        noteY: -150
      });
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var P = PAUSE_LAYOUT;
      var PauseMenu = exports('PauseMenu', /*#__PURE__*/function () {
        /** `items` are shown under Resume, in order. `onResume` runs when Resume closes the menu. */
        function PauseMenu(parent, halfW, halfH, items, onResume) {
          var _this = this;
          this.buttonNode = void 0;
          this.panel = void 0;
          this.g = void 0;
          this.items = [];
          this.fingers = {};
          this.halfW = halfW;
          this.halfH = halfH;
          this.onResume = onResume;
          this.buttonNode = this.addNode(parent, 'pause-button');
          var bg = this.buttonNode.addComponent(Graphics);
          bg.fillColor = rgba(45, 45, 58);
          bg.strokeColor = rgba(110, 110, 130);
          bg.lineWidth = 2;
          bg.roundRect(P.button.x - P.button.w / 2, P.button.y - P.button.h / 2, P.button.w, P.button.h, 12);
          bg.fill();
          bg.stroke();
          // Two bars of a pause sign, then the word.
          bg.fillColor = rgba(235, 235, 240);
          bg.rect(P.button.x - 44, P.button.y - 10, 6, 20);
          bg.fill();
          bg.rect(P.button.x - 33, P.button.y - 10, 6, 20);
          bg.fill();
          makeLabel(this.buttonNode, t('fight.pause.button'), 24, P.button.x + 12, P.button.y, rgba(235, 235, 240));
          this.panel = this.addNode(parent, 'pause-menu');
          this.g = this.panel.addComponent(Graphics);
          makeLabel(this.panel, t('fight.pause.title'), 60, 0, P.titleY, rgba(255, 215, 70));
          var all = [{
            label: t('fight.pause.resume'),
            action: function action() {
              return _this.resume();
            }
          }].concat(items);
          all.forEach(function (it, i) {
            var y = P.firstY - i * P.rowGap;
            makeLabel(_this.panel, it.label, 34, 0, y, rgba(235, 235, 240));
            _this.items.push(_extends({}, it, {
              x: 0,
              y: y,
              w: P.itemW,
              h: P.itemH
            }));
          });
          var notes = items.map(function (it) {
            return it.note;
          }).filter(function (n) {
            return !!n;
          }).join('\n');
          if (notes) makeLabel(this.panel, notes, 22, 0, P.firstY - all.length * P.rowGap + 20, rgba(140, 140, 155));
          this.panel.active = false;
        }
        var _proto = PauseMenu.prototype;
        /** True if (x, y) is on the Pause button (only while it shows). */
        _proto.buttonAt = function buttonAt(x, y) {
          return this.buttonNode.active && inside(P.button, x, y);
        }

        /** Hides the Pause button (the fight is over) or shows it again. */;
        _proto.showButton = function showButton(on) {
          if (this.buttonNode.active !== on) this.buttonNode.active = on;
        };
        _proto.open = function open() {
          if (this.isOpen) return;
          this.fingers = {};
          var parent = this.panel.parent;
          if (parent) this.panel.setSiblingIndex(parent.children.length - 1);
          this.panel.active = true;
          this.draw();
        };
        _proto.close = function close() {
          this.panel.active = false;
          this.fingers = {};
        };
        _proto.down = function down(id, x, y) {
          this.fingers[id] = this.itemAt(x, y);
        };
        _proto.up = function up(id, x, y) {
          var was = this.fingers[id];
          delete this.fingers[id];
          if (was === undefined || was < 0 || this.itemAt(x, y) !== was) return;
          this.items[was].action();
        };
        _proto.resume = function resume() {
          this.close();
          this.onResume();
        };
        _proto.itemAt = function itemAt(x, y) {
          for (var i = 0; i < this.items.length; i++) if (inside(this.items[i], x, y)) return i;
          return -1;
        };
        _proto.draw = function draw() {
          var g = this.g;
          g.clear();
          g.fillColor = rgba(10, 10, 16, 235);
          g.rect(-this.halfW, -this.halfH, this.halfW * 2, this.halfH * 2);
          g.fill();
          this.items.forEach(function (b, i) {
            g.fillColor = rgba(50, 50, 66);
            g.strokeColor = i === 0 ? rgba(255, 215, 70) : rgba(150, 150, 170);
            g.lineWidth = i === 0 ? 5 : 3;
            g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14);
            g.fill();
            g.stroke();
          });
        };
        _proto.addNode = function addNode(parent, name) {
          var n = new Node(name);
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(this.halfW * 2, this.halfH * 2);
          parent.addChild(n);
          return n;
        };
        _createClass(PauseMenu, [{
          key: "isOpen",
          get: function get() {
            return this.panel.active;
          }
        }]);
        return PauseMenu;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/player-pose.ts", ['cc', './combat2.ts', './config.ts', './gestures.ts'], function (exports) {
  var cclegacy, chainStrikesLeft, FIGHT_FIGURE, FIGHT_FEEL, dirVector;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      chainStrikesLeft = module.chainStrikesLeft;
    }, function (module) {
      FIGHT_FIGURE = module.FIGHT_FIGURE;
      FIGHT_FEEL = module.FIGHT_FEEL;
    }, function (module) {
      dirVector = module.dirVector;
    }],
    execute: function () {
      exports({
        chainReadiness: chainReadiness,
        guardPoint: guardPoint,
        playerHitPoint: playerHitPoint,
        playerPose: playerPose
      });
      cclegacy._RF.push({}, "2ade7SVqblOJbk6tttatz+P", "player-pose", undefined);
      var F = FIGHT_FIGURE;
      var FF = FIGHT_FEEL;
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
          swing = null,
          bladeScale = 1;
        var a = i.lastAttack;
        var since = a ? i.nowMs - a.atMs : Infinity;
        var bounce = fade(i.bounceAtMs === undefined ? null : i.bounceAtMs, i.nowMs, F.slashMs);
        var o = i.outcome || null;
        var end = o ? Math.max(0, Math.min(1, (i.nowMs - o.atMs) / FF.endingMs)) : 0;
        if (o && o.won) {
          // Victory: the sword goes up over the head.
          var k = ease(end * 2);
          hand = {
            x: rest.x + (0.25 * s - rest.x) * k,
            y: rest.y + (1.15 * s - rest.y) * k
          };
          swordAngle = F.restAngle + (Math.PI / 2 - F.restAngle) * k;
        } else if (o) {
          // Defeat: the sword falls away.
          hand = rest;
          swordAngle = F.stunAngle - 0.8 * ease(end);
        } else if (i.stunned) {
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
        } else if (bounce > 0) {
          // A strike into a covered side: the blade is knocked back up and away, the hand pulled in.
          hand = {
            x: rest.x * (1 - 0.4 * bounce),
            y: rest.y + 0.35 * s * bounce
          };
          swordAngle = F.restAngle + 0.9 * bounce;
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
          bladeScale = 1 - (1 - F.stabBlade) * out;
        }
        var hurt = fade(i.hitAtMs, i.nowMs, F.flinchMs);
        var shake = hurt > 0 ? Math.sin(i.nowMs / 18) * F.flinch * hurt : 0;
        var lean = i.dodgeSide ? i.dodgeSide === 'left' ? -1 : 1 : 0;
        var slide = i.dodgeShift !== undefined ? i.dodgeShift : lean * F.dodgeLean;
        // Knocked down by a hit (bigger than the shake), pushed back a little by a hit on your block.
        var push = fade(i.blockHitAtMs === undefined ? null : i.blockHitAtMs, i.nowMs, FF.block.pushMs) * FF.block.pushPx;
        var slump = o && !o.won ? ease(end) : 0;
        var tiltSide = slide === 0 ? 0 : slide < 0 ? -1 : 1;
        return {
          offset: {
            x: slide + shake,
            y: (hurt > 0 ? -hurt * FF.hurt.recoilPx : 0) - push - slump * 50
          },
          tilt: -tiltSide * F.dodgeTilt * Math.min(1, Math.abs(slide) / Math.max(1, F.dodgeLean)) + (hurt > 0 ? Math.sin(i.nowMs / 30) * FF.hurt.recoilTilt * hurt : 0) - slump * 0.45,
          hand: hand,
          swordAngle: swordAngle,
          guardGrip: guardGrip,
          bladeScale: bladeScale,
          swing: swing,
          counterFlash: fade(i.counterAtMs, i.nowMs, F.counterFlashMs),
          hurt: hurt
        };
      }

      /** Your raised sword's middle on screen when you block side `dir` (where a blocked limb is stopped). */
      function guardPoint(dir) {
        var v = dirVector(dir),
          s = F.size;
        return {
          x: F.x + (F.swingCentre.x + v.x * F.blockReach) * s,
          y: F.y + (F.swingCentre.y + v.y * F.blockReach) * s
        };
      }

      /**
       * Where a monster's strike from side `dir` lands on you on screen: at the screen edge on its side, at your
       * shoulders' height; a straight overhead one on your head, a straight low one on your middle.
       */
      function playerHitPoint(dir) {
        var v = dirVector(dir),
          s = F.size;
        var side = Math.abs(v.x) < 0.1 ? 0 : Math.sign(v.x);
        if (side === 0) return {
          x: F.x,
          y: F.y + (v.y > 0 ? 1.0 : 0.15) * s
        };
        return {
          x: side * F.hitEdgeX,
          y: F.y + (F.hitY + 0.35 * v.y) * s
        };
      }

      /** The chain on your sword (R-20261209-0026), fight time, from the state: `left` = strikes left in the chain (the
       * lit pips), `waiting` = share of the pause after a chain still to go (0 = not resting: the sword lowered and the
       * fill climbing it), `flash` = 0..1 in the short moment right after the pause ended (the "ready" flash). The short
       * gap between strikes of a chain is not shown on the sword (a strike in it says "Too fast"). */

      function chainReadiness(f) {
        var p = f.player;
        var left = chainStrikesLeft(f);
        if (p.pauseUntilMs <= 0) return {
          left: left,
          waiting: 0,
          flash: 0
        }; // no chain spent yet this fight
        if (f.timeMs < p.pauseUntilMs) return {
          left: left,
          waiting: Math.min(1, (p.pauseUntilMs - f.timeMs) / Math.max(1, p.chainPauseMs)),
          flash: 0
        };
        var since = f.timeMs - p.pauseUntilMs;
        return {
          left: left,
          waiting: 0,
          flash: since < F.readyFlashMs ? 1 - since / F.readyFlashMs : 0
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/player-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './feel-model.ts', './gestures.ts', './combat.ts', './player-pose.ts', './scene-projection.ts'], function (exports) {
  var _createClass, cclegacy, Node, Layers, UITransform, Graphics, Color, FIGHT_LAYOUT, FIGHT_FEEL, FIGHT_FIGURE, FIGHT_LINES, FIGHT_SCENE, approach, dirVector, PLAYER_TIMING, playerPose, chainReadiness, monsterDepth, playerDepth, travel, axisPoint;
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
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_FEEL = module.FIGHT_FEEL;
      FIGHT_FIGURE = module.FIGHT_FIGURE;
      FIGHT_LINES = module.FIGHT_LINES;
      FIGHT_SCENE = module.FIGHT_SCENE;
    }, function (module) {
      approach = module.approach;
    }, function (module) {
      dirVector = module.dirVector;
    }, function (module) {
      PLAYER_TIMING = module.PLAYER_TIMING;
    }, function (module) {
      playerPose = module.playerPose;
      chainReadiness = module.chainReadiness;
    }, function (module) {
      monsterDepth = module.monsterDepth;
      playerDepth = module.playerDepth;
      travel = module.travel;
      axisPoint = module.axisPoint;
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
          this.counterAtMs = null;
          this.blockHitAtMs = null;
          this.bounceAtMs = null;
          this.outcome = null;
          /** The dodge slide now (px, smoothed: out fast, back slower), its value a frame ago, and that frame's time. */
          this.dodgeX = 0;
          this.lastDodgeX = 0;
          this.lastRealMs = 0;
          /** The slide's speed (px per real ms), kept through a frame with no time (a frozen page). */
          this.slideSpeed = 0;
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
          this.counterAtMs = null;
          this.blockHitAtMs = null;
          this.bounceAtMs = null;
          this.outcome = null;
          this.dodgeX = 0;
          this.lastDodgeX = 0;
          this.slideSpeed = 0;
        };
        _proto.onEvent = function onEvent(e, realMs) {
          if (e.type === 'strike') {
            this.lastAttack = {
              kind: e.attack === 'stab' || e.input === 'C' ? 'stab' : 'slash',
              dir: e.input === 'C' ? null : e.input,
              atMs: realMs
            };
            this.bounceAtMs = e.blocked && !e.skillId ? realMs : null;
          } else if (e.type === 'monsterHit' || e.type === 'guardBreak') this.hitAtMs = realMs;else if (e.type === 'countered') this.counterAtMs = realMs;else if (e.type === 'blocked') this.blockHitAtMs = realMs;else if (e.type === 'fightOver') this.outcome = {
            won: e.winner === 'player',
            atMs: realMs
          };
        };
        _proto.update = function update(f, realMs, level) {
          if (level === void 0) {
            level = 'full';
          }
          var p = f.player;
          var dt = Math.max(0, Math.min(100, realMs - this.lastRealMs));
          this.lastRealMs = realMs;
          var target = p.dodge ? (p.dodge.side === 'left' ? -1 : 1) * FIGHT_FEEL.dodge.travelPx : 0;
          this.lastDodgeX = this.dodgeX;
          this.dodgeX = approach(this.dodgeX, target, dt, target !== 0 ? FIGHT_FEEL.dodge.outTauMs : FIGHT_FEEL.dodge.backTauMs);
          var pose = playerPose({
            nowMs: realMs,
            lastAttack: this.lastAttack,
            blockDir: p.block ? p.block.dir : null,
            dodgeSide: p.dodge ? p.dodge.side : null,
            stunned: p.stunUntilMs > f.timeMs,
            hitAtMs: this.hitAtMs,
            counterAtMs: this.counterAtMs,
            dodgeShift: this.dodgeX,
            blockHitAtMs: this.blockHitAtMs,
            bounceAtMs: this.bounceAtMs,
            outcome: this.outcome
          });
          var g = this.g;
          g.clear();
          var s = FIGHT_FIGURE.size;
          // Motion smear: see-through copies of the figure behind a fast slide.
          if (dt > 0) this.slideSpeed = (this.dodgeX - this.lastDodgeX) / dt;
          var speed = this.slideSpeed;
          var smear = Math.min(1, Math.abs(speed) / 1.2);
          var ghosts = level === 'full' ? FIGHT_FEEL.dodge.ghosts : level === 'reduced' ? 1 : 0;
          for (var k = ghosts; k >= 1 && smear > 0.05; k--) {
            var _back = -Math.sign(speed) * k * FIGHT_FEEL.dodge.ghostSpacing * FIGHT_FEEL.dodge.travelPx * smear;
            this.silhouette(FIGHT_FIGURE.x + pose.offset.x + _back, FIGHT_FIGURE.y + pose.offset.y, pose.tilt, rgba(120, 210, 255, Math.round(90 * smear * (1 - k / (ghosts + 1)))));
          }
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
          var tint = function tint(r, gg, b, a) {
            if (a === void 0) {
              a = 255;
            }
            return rgba(Math.round(r + (230 - r) * red * 0.6), Math.round(gg * (1 - red * 0.5)), Math.round(b * (1 - red * 0.5)), a);
          };
          var A = FIGHT_FIGURE.bodyAlpha;

          // Seen from behind (Eric's references: the camera behind the player): back and shoulders, the back of
          // the head, the sword arm. See-through, so the monster's feet and the lower lines show through.
          var back = this.backOutline(s).map(function (q) {
            return at(q.x, q.y);
          });
          g.fillColor = tint(46, 56, 82, A);
          back.forEach(function (q, i) {
            return i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y);
          });
          g.close();
          g.fill();
          // Shoulder blades and the spine: a few darker strokes so it reads as a back.
          g.strokeColor = tint(10, 12, 20, Math.round(A * 0.7));
          g.lineWidth = 4;
          var q0 = at(0, 0.5 * s),
            q1 = at(0, -0.9 * s);
          g.moveTo(q0.x, q0.y);
          g.lineTo(q1.x, q1.y);
          for (var _i = 0, _arr = [-1, 1]; _i < _arr.length; _i++) {
            var sx = _arr[_i];
            q0 = at(sx * 0.15 * s, 0.35 * s);
            q1 = at(sx * 0.5 * s, -0.05 * s);
            var qc = at(sx * 0.55 * s, 0.35 * s);
            g.moveTo(q0.x, q0.y);
            g.quadraticCurveTo(qc.x, qc.y, q1.x, q1.y);
          }
          g.stroke();
          // Neck and the back of the head (all hair), ears at the sides.
          var neck = [at(-0.15 * s, 0.6 * s), at(-0.13 * s, 0.82 * s), at(0.13 * s, 0.82 * s), at(0.15 * s, 0.6 * s)];
          g.fillColor = tint(150, 115, 90, A);
          neck.forEach(function (q, i) {
            return i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y);
          });
          g.close();
          g.fill();
          var head = at(0, 0.98 * s);
          for (var _i2 = 0, _arr2 = [-1, 1]; _i2 < _arr2.length; _i2++) {
            var _sx = _arr2[_i2];
            var e = at(_sx * 0.29 * s, 0.94 * s);
            g.fillColor = tint(170, 130, 100, A);
            g.ellipse(e.x, e.y, 0.06 * s, 0.09 * s);
            g.fill();
          }
          g.fillColor = tint(74, 54, 38, Math.min(255, A + 40));
          g.circle(head.x, head.y, 0.29 * s);
          g.fill();
          // Rim light along the shoulders and the head.
          g.strokeColor = rgba(150, 200, 250, FIGHT_FIGURE.rimAlpha);
          g.lineWidth = 4;
          var rim = back.slice(1, back.length - 1);
          rim.forEach(function (q, i) {
            return i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y);
          });
          g.stroke();
          g.circle(head.x, head.y, 0.29 * s);
          g.stroke();

          // Sword arm: right shoulder to the hand (an elbow out to the side), see-through like the back.
          var hand = at(pose.hand.x, pose.hand.y);
          var sh = at(0.78 * s, 0.42 * s);
          var elbow = at((0.78 * s + pose.hand.x) / 2 + 0.28 * s, (0.42 * s + pose.hand.y) / 2 - 0.2 * s);
          g.strokeColor = tint(52, 64, 94, Math.min(255, A + 30));
          g.lineWidth = 0.24 * s;
          g.moveTo(sh.x, sh.y);
          g.quadraticCurveTo(elbow.x, elbow.y, hand.x, hand.y);
          g.stroke();
          g.fillColor = tint(150, 115, 90, Math.min(255, A + 50));
          g.circle(hand.x, hand.y, 0.11 * s);
          g.fill();

          // Sword: from the hand (or centred on it for a block), a crossguard at the hand. A stab draws it shorter:
          // it points away into the picture.
          // The chain (fight state): pips on the blade = strikes left; in the pause after a chain the sword at rest is
          // lowered and dim with a fill climbing it; when the pause ends, a flash.
          var ready = chainReadiness(f);
          var atRest = pose.swing === null && !pose.guardGrip && !p.block && p.stunUntilMs <= f.timeMs && !this.outcome;
          var droop = atRest ? FIGHT_FIGURE.gapDroop * ready.waiting : 0;
          var ang = pose.swordAngle + pose.tilt + droop;
          var len = FIGHT_FIGURE.swordLength * s * pose.bladeScale;
          var ux = Math.cos(ang),
            uy = Math.sin(ang);
          var grip = pose.guardGrip ? 0.35 * len : 0;
          var b0 = {
            x: hand.x - ux * grip,
            y: hand.y - uy * grip
          };
          var b1 = {
            x: hand.x + ux * (len - grip),
            y: hand.y + uy * (len - grip)
          };
          if (pose.swing !== null) {
            // A faint trail of the blade tip behind a slash.
            g.strokeColor = rgba(255, 255, 255, Math.round(120 * (1 - pose.swing)));
            g.lineWidth = 14;
            g.moveTo(b1.x - ux * 40, b1.y - uy * 40);
            g.lineTo(b1.x, b1.y);
            g.stroke();
          }
          var gold = pose.counterFlash;
          if (gold > 0) {
            g.strokeColor = rgba(255, 215, 70, Math.round(200 * gold));
            g.lineWidth = 22;
            g.moveTo(b0.x, b0.y);
            g.lineTo(b1.x, b1.y);
            g.stroke();
          }
          if (ready.flash > 0 && gold <= 0) {
            // Ready again: a short white-blue glow along the blade and a spark at its tip.
            g.strokeColor = rgba(190, 235, 255, Math.round(190 * ready.flash));
            g.lineWidth = 20;
            g.moveTo(b0.x, b0.y);
            g.lineTo(b1.x, b1.y);
            g.stroke();
            g.fillColor = rgba(255, 255, 255, Math.round(230 * ready.flash));
            g.circle(b1.x, b1.y, 8 + 10 * ready.flash);
            g.fill();
          }
          var dim = ready.waiting > 0 && gold <= 0.3;
          var bladeA = dim ? Math.round(FIGHT_FIGURE.gapBladeAlpha + (255 - FIGHT_FIGURE.gapBladeAlpha) * (1 - ready.waiting) * 0.4) : 255;
          g.strokeColor = gold > 0.3 ? rgba(255, 235, 150) : dim ? rgba(150, 150, 168, bladeA) : rgba(214, 214, 232);
          g.lineWidth = 10;
          g.moveTo(b0.x, b0.y);
          g.lineTo(b1.x, b1.y);
          g.stroke();
          // A bright edge along the blade (only when the next strike is ready).
          if (!dim) {
            g.strokeColor = rgba(245, 248, 255, 200);
            g.lineWidth = 3;
            g.moveTo(b0.x - uy * 2, b0.y + ux * 2);
            g.lineTo(b1.x - uy * 2, b1.y + ux * 2);
            g.stroke();
          }
          if (dim) {
            // The pause running out: a light fill climbs the blade from the hand to the tip.
            var _k = 1 - ready.waiting;
            g.strokeColor = rgba(150, 215, 255, 200);
            g.lineWidth = 6;
            g.moveTo(b0.x, b0.y);
            g.lineTo(b0.x + (b1.x - b0.x) * _k, b0.y + (b1.y - b0.y) * _k);
            g.stroke();
          }
          g.strokeColor = rgba(168, 135, 58);
          g.lineWidth = 10;
          var gx = -uy * 0.15 * s,
            gy = ux * 0.15 * s;
          g.moveTo(hand.x - gx, hand.y - gy);
          g.lineTo(hand.x + gx, hand.y + gy);
          g.stroke();
          if (!this.outcome) {
            // Strikes left in the chain: lit pips on the blade (gold-white), used ones dark.
            for (var i = 0; i < PLAYER_TIMING.chainSize && i < FIGHT_FIGURE.pipAt.length; i++) {
              var q = {
                x: b0.x + (b1.x - b0.x) * FIGHT_FIGURE.pipAt[i],
                y: b0.y + (b1.y - b0.y) * FIGHT_FIGURE.pipAt[i]
              };
              var lit = i < ready.left;
              g.fillColor = lit ? rgba(255, 236, 160) : rgba(30, 34, 48, 230);
              g.circle(q.x, q.y, FIGHT_FIGURE.pipR);
              g.fill();
              g.strokeColor = lit ? rgba(255, 190, 60) : rgba(120, 130, 150, 200);
              g.lineWidth = 2;
              g.circle(q.x, q.y, FIGHT_FIGURE.pipR);
              g.stroke();
            }
          }
          this.drawStrikeFx(g, realMs);
        }

        /**
         * Your strike sent away from the camera: a slash is a white crescent along the swipe that flies from your sword
         * to the monster, shrinking with distance; a stab a bright point that shoots straight in. The streak or ring on
         * the monster itself is drawn by lines-view.ts when it arrives.
         */;
        _proto.drawStrikeFx = function drawStrikeFx(g, realMs) {
          var a = this.lastAttack;
          if (!a) return;
          var t = (realMs - a.atMs) / FIGHT_LINES.playerFxMs;
          if (t < 0 || t >= 1) return;
          var from = {
            x: FIGHT_FIGURE.x,
            y: FIGHT_FIGURE.y + FIGHT_FIGURE.swingCentre.y * FIGHT_FIGURE.size
          };
          var to = {
            x: FIGHT_LAYOUT.monsterX,
            y: FIGHT_LAYOUT.monsterY
          };
          var dm = monsterDepth(FIGHT_SCENE),
            dp = playerDepth(FIGHT_SCENE);
          var q = travel(from, dp, to, dm, Math.min(1, t * 1.4), axisPoint(FIGHT_SCENE));
          var k = dp / q.depth; // 1 at your sword, small at the monster
          var fade = 1 - t;
          if (a.kind === 'stab' || !a.dir) {
            g.fillColor = rgba(255, 255, 255, Math.round(220 * fade));
            g.circle(q.x, q.y, 6 + 26 * k);
            g.fill();
            return;
          }
          var v = dirVector(a.dir);
          // The crescent bows to the left of its travel, like a blade's edge.
          var n = {
            x: -v.y,
            y: v.x
          };
          var R = 150 * k + 30;
          var p0 = {
              x: q.x - v.x * R,
              y: q.y - v.y * R
            },
            p1 = {
              x: q.x + v.x * R,
              y: q.y + v.y * R
            };
          g.fillColor = rgba(255, 255, 255, Math.round(200 * fade));
          g.moveTo(p0.x, p0.y);
          g.quadraticCurveTo(q.x + n.x * R * 0.9, q.y + n.y * R * 0.9, p1.x, p1.y);
          g.quadraticCurveTo(q.x + n.x * R * 0.4, q.y + n.y * R * 0.4, p0.x, p0.y);
          g.close();
          g.fill();
        }

        /** Shoulders and back from behind (origin = middle of the shoulders' base, y up), as a closed outline. */;
        _proto.backOutline = function backOutline(s) {
          var pts = [{
            x: -0.66 * s,
            y: -1.15 * s
          }];
          // Left side up to the shoulder, over the shoulders to the neck, and down the right side.
          pts.push({
            x: -0.86 * s,
            y: 0.05 * s
          });
          for (var i = 0; i <= 6; i++) {
            var a = Math.PI - Math.PI / 2 * (i / 6);
            pts.push({
              x: -0.62 * s + Math.cos(a) * 0.3 * s,
              y: 0.28 * s + Math.sin(a) * 0.3 * s
            });
          }
          pts.push({
            x: -0.2 * s,
            y: 0.62 * s
          }, {
            x: 0.2 * s,
            y: 0.62 * s
          });
          for (var _i3 = 0; _i3 <= 6; _i3++) {
            var _a = Math.PI / 2 - Math.PI / 2 * (_i3 / 6);
            pts.push({
              x: 0.62 * s + Math.cos(_a) * 0.3 * s,
              y: 0.28 * s + Math.sin(_a) * 0.3 * s
            });
          }
          pts.push({
            x: 0.86 * s,
            y: 0.05 * s
          }, {
            x: 0.66 * s,
            y: -1.15 * s
          });
          return pts;
        }

        /** Back and head in one colour (a dodge ghost). */;
        _proto.silhouette = function silhouette(ox, oy, tilt, color) {
          var g = this.g,
            s = FIGHT_FIGURE.size;
          var c = Math.cos(tilt),
            sn = Math.sin(tilt);
          var at = function at(x, y) {
            return {
              x: ox + x * c - y * sn,
              y: oy + x * sn + y * c
            };
          };
          g.fillColor = color;
          this.backOutline(s).forEach(function (q0, i) {
            var q = at(q0.x, q0.y);
            if (i === 0) g.moveTo(q.x, q.y);else g.lineTo(q.x, q.y);
          });
          g.close();
          g.fill();
          var head = at(0, 0.98 * s);
          g.circle(head.x, head.y, 0.29 * s);
          g.fill();
        };
        _proto.destroy = function destroy() {
          if (this.node && this.node.isValid) this.node.destroy();
        };
        _createClass(PlayerView, [{
          key: "offsetX",
          get: /** How far the figure is slid sideways now (the Iron Wall dome follows it). */
          function get() {
            return this.dodgeX;
          }
        }]);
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

System.register("chunks:///_virtual/rarity-color.ts", ['cc', './gear-view.ts'], function (exports) {
  var cclegacy, Color, RARITY_RGB;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
    }, function (module) {
      RARITY_RGB = module.RARITY_RGB;
    }],
    execute: function () {
      exports('rarityColor', rarityColor);
      cclegacy._RF.push({}, "3e239j6HmBFAKujH2vHUMcI", "rarity-color", undefined);
      function rarityColor(r) {
        var c = RARITY_RGB[r];
        return new Color(c[0], c[1], c[2], 255);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/result-model.ts", ['cc', './run.ts', './gear-view.ts', './i18n.ts', './result-text.ts'], function (exports) {
  var cclegacy, checkpointFloors, pieceShort, t, RESULT_TEXT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      checkpointFloors = module.checkpointFloors;
    }, function (module) {
      pieceShort = module.pieceShort;
    }, function (module) {
      t = module.t;
    }, function (module) {
      RESULT_TEXT = module.RESULT_TEXT;
    }],
    execute: function () {
      exports({
        resultView: resultView,
        saveFailedText: saveFailedText,
        stuckTip: stuckTip
      });
      cclegacy._RF.push({}, "90ec80P9gJIZaf4q89zaIoA", "result-model", undefined); // What the result page says when a run ends (left at a checkpoint, died, gave up), and which buttons it offers,
      /** Deaths in a row before the result page shows the tip (agent's choice). */
      var STUCK_TIP_AFTER = exports('STUCK_TIP_AFTER', 3);

      /** The red line after a failed save, in the game's language (flow.ts shows it on the next page). */
      function saveFailedText() {
        return RESULT_TEXT.saveFailed;
      }

      /**
       * What to try after dying `deathsInRow` times in a row: an earlier checkpoint, unspent points, the blacksmith and
       * potions, a slower speed. '' below STUCK_TIP_AFTER. Text only: it changes nothing.
       */
      function stuckTip(c, startFloor, deathsInRow) {
        if (deathsInRow < STUCK_TIP_AFTER) return '';
        var tips = [];
        var earlier = checkpointFloors(c).filter(function (f) {
          return f < startFloor;
        });
        if (earlier.length) tips.push(RESULT_TEXT.tipEarlier(earlier[earlier.length - 1]));
        var pts = c.statPoints + c.perkPoints;
        if (pts > 0) tips.push(RESULT_TEXT.tipPoints(pts));
        tips.push(RESULT_TEXT.tipGear);
        tips.push(RESULT_TEXT.tipSlow);
        return RESULT_TEXT.stuck + RESULT_TEXT.tipJoin + tips.join(RESULT_TEXT.tipJoin);
      }
      var names = function names(xs) {
        return xs.map(pieceShort).join(t('common.listJoin'));
      };
      function resultView(e, saved, deathsInRow) {
        if (deathsInRow === void 0) {
          deathsInRow = 0;
        }
        var left = e.reason === 'left';
        var lines = [RESULT_TEXT.reached(e.startFloor, e.floor, e.floorsCleared, e.duelsWon), RESULT_TEXT.expKept, RESULT_TEXT.banked(e.banked.gold, e.banked.ore, e.banked.pieces.length)];
        if (!left) lines.push(RESULT_TEXT.lost(e.lost.gold, e.lost.ore, e.lost.pieces.length));
        if (e.banked.pieces.length) lines.push(RESULT_TEXT.newPieces(names(e.banked.pieces)));
        if (e.lost.pieces.length) lines.push(RESULT_TEXT.lostPieces(names(e.lost.pieces)));
        if (e.soldForSpace.count) lines.push(RESULT_TEXT.soldForSpace(e.soldForSpace.count, e.soldForSpace.gold));
        var cps = checkpointFloors(e.character);
        return {
          title: left ? RESULT_TEXT.titleLeft : e.reason === 'died' ? RESULT_TEXT.titleDied : RESULT_TEXT.titleGaveUp,
          won: left,
          lines: lines,
          buttons: [{
            id: 'gate',
            label: RESULT_TEXT.again(cps[cps.length - 1])
          }, {
            id: 'town',
            label: RESULT_TEXT.town
          }],
          warning: saved ? '' : RESULT_TEXT.saveFailed,
          tip: left ? '' : stuckTip(e.character, e.startFloor, deathsInRow)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/result-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './audio.ts', './i18n.ts', './hit.ts', './ui-page.ts', './result-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, playSound, language, wrapText, UI, UiPage, resultView;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      playSound = module.playSound;
    }, function (module) {
      language = module.language;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      UI = module.UI;
      UiPage = module.UiPage;
    }, function (module) {
      resultView = module.resultView;
    }],
    execute: function () {
      cclegacy._RF.push({}, "b35585PUJBBULh0S2WL6Z0V", "result-page", undefined); // When a run ends: left at a checkpoint (everything banked), died or gave up (EXP kept, half the run's loot lost):
      /** Font size of the lines by how many rows they take (agent's layout): they stay above the buttons. */
      var LINE_FITS = [{
        size: 26,
        chars: 42,
        rows: 12
      }, {
        size: 22,
        chars: 50,
        rows: 15
      }, {
        size: 19,
        chars: 58,
        rows: 18
      }];
      var ResultPage = exports('ResultPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(ResultPage, _UiPage);
        /** `deathsInRow`: runs lost in a row, this one included (the stuck tip shows from 3). */
        function ResultPage(end, saved, on, deathsInRow) {
          var _this;
          if (deathsInRow === void 0) {
            deathsInRow = 0;
          }
          _this = _UiPage.call(this) || this;
          _this.end = end;
          _this.saved = saved;
          _this.on = on;
          _this.deathsInRow = deathsInRow;
          return _this;
        }
        var _proto = ResultPage.prototype;
        _proto.enter = function enter(root) {
          _UiPage.prototype.enter.call(this, root);
          if (this.end.reason === 'left' && this.end.banked.gold > 0) playSound('levelUp'); // once, when the page opens
        }

        /** Debug handle for browser checks. */;
        _proto.press = function press(id) {
          this.on[id]();
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = resultView(this.end, this.saved, this.deathsInRow);
          this.label(v.title, 72, 0, 540, v.won ? UI.gold : UI.red);
          var rows = function rows(f) {
            return [].concat(v.lines, [v.warning, v.tip]).filter(function (l) {
              return l;
            }).reduce(function (n, l) {
              return n + wrapText(l, f.chars).split('\n').length;
            }, 0);
          };
          // Chinese text stays at 22 or larger (its smaller sizes are hard to read on a phone): the 19 fit is English only.
          var fits = language() === 'zh' ? LINE_FITS.filter(function (f) {
            return f.size >= 22;
          }) : LINE_FITS;
          var fit = fits.find(function (f) {
            return rows(f) <= f.rows;
          }) || fits[fits.length - 1];
          var y = 440;
          v.lines.forEach(function (line, i) {
            return y = _this2.block(wrapText(line, fit.chars), fit.size, y, i === 3 && !v.won ? UI.red : UI.text, 12);
          });
          if (v.warning) y = this.block(wrapText(v.warning, fit.chars), fit.size - 2, y, UI.red, 10);
          if (v.tip) this.block(wrapText(v.tip, fit.chars), fit.size - 2, y, UI.cyan, 10);
          v.buttons.forEach(function (b, i) {
            return _this2.button(0, -300 - i * 120, 480, 100, b.label, function () {
              return _this2.press(b.id);
            }, {
              primary: i === 0
            });
          });
        };
        _createClass(ResultPage, [{
          key: "view",
          get: function get() {
            return resultView(this.end, this.saved, this.deathsInRow);
          }
        }]);
        return ResultPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/result-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t, tn;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
      tn = module.tn;
    }],
    execute: function () {
      cclegacy._RF.push({}, "660baCHPP9JeJSyJJ/ETmEo", "result-text", undefined);
      var RESULT_TEXT = exports('RESULT_TEXT', {
        get titleLeft() {
          return t('result.titleLeft');
        },
        get titleDied() {
          return t('result.titleDied');
        },
        get titleGaveUp() {
          return t('result.titleGaveUp');
        },
        reached: function reached(start, floor, cleared, duels) {
          return t('result.reached', {
            start: start,
            floor: floor,
            cleared: tn('result.floorsCleared', cleared),
            duels: tn('result.duelsWon', duels)
          });
        },
        get expKept() {
          return t('result.expKept');
        },
        banked: function banked(gold, ore, pieces) {
          return t('result.banked', {
            gold: gold,
            ore: ore,
            pieces: tn('result.pieces', pieces)
          });
        },
        lost: function lost(gold, ore, pieces) {
          return t('result.lost', {
            gold: gold,
            ore: ore,
            pieces: tn('result.pieces', pieces)
          });
        },
        lostPieces: function lostPieces(names) {
          return t('result.lostPieces', {
            names: names
          });
        },
        newPieces: function newPieces(names) {
          return t('result.newPieces', {
            names: names
          });
        },
        soldForSpace: function soldForSpace(count, gold) {
          return t('result.soldForSpace', {
            pieces: tn('result.pieces', count),
            gold: gold
          });
        },
        get town() {
          return t('result.town');
        },
        again: function again(floor) {
          return t('result.again', {
            floor: floor
          });
        },
        get saveFailed() {
          return t('result.saveFailed');
        },
        get stuck() {
          return t('result.stuck');
        },
        tipEarlier: function tipEarlier(floor) {
          return t('result.tipEarlier', {
            floor: floor
          });
        },
        tipPoints: function tipPoints(n) {
          return tn('result.tipPoints', n);
        },
        get tipGear() {
          return t('result.tipGear');
        },
        get tipSlow() {
          return t('result.tipSlow');
        },
        /** Between the tips ('' in Chinese, which needs no space after a full stop). */
        get tipJoin() {
          return t('result.tipJoin');
        }
      });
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

System.register("chunks:///_virtual/run-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character2.ts', './i18n.ts', './names.ts', './gear2.ts', './floors2.ts', './run.ts', './gear-view.ts', './run-text.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, CHARACTER, t, skillName$1, skillCombo, zoneName, zoneDebuff, MERCHANT, zoneOf, nextDuel, maxHpOf, atCheckpoint, pieceShort, RUN_TEXT;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CHARACTER = module.CHARACTER;
    }, function (module) {
      t = module.t;
    }, function (module) {
      skillName$1 = module.skillName;
      skillCombo = module.skillCombo;
      zoneName = module.zoneName;
      zoneDebuff = module.zoneDebuff;
    }, function (module) {
      MERCHANT = module.MERCHANT;
    }, function (module) {
      zoneOf = module.zoneOf;
    }, function (module) {
      nextDuel = module.nextDuel;
      maxHpOf = module.maxHpOf;
      atCheckpoint = module.atCheckpoint;
    }, function (module) {
      pieceShort = module.pieceShort;
    }, function (module) {
      RUN_TEXT = module.RUN_TEXT;
    }],
    execute: function () {
      exports({
        duelFightTexts: duelFightTexts,
        runView: runView
      });
      cclegacy._RF.push({}, "29b2b/DnrFKvLWasnlkqum+", "run-model", undefined); // The run page without the engine: between two duels of a run it shows what the last duel gave (duel and floor
      var RUN_PIECES_SHOWN = exports('RUN_PIECES_SHOWN', 4);
      function skillName(id) {
        return RUN_TEXT.skillWithCombo(skillName$1(id), skillCombo(id));
      }

      /** `last` = the duel just won (null right after entering or a reload); `confirmGiveUp` = Give up was pressed once. */
      function runView(c, last, confirmGiveUp) {
        if (confirmGiveUp === void 0) {
          confirmGiveUp = false;
        }
        var run = c.run;
        var d = nextDuel(c);
        var max = maxHpOf(c);
        var outcome = [];
        if (last) {
          outcome.push(RUN_TEXT.beat(last.monsterName, last.xpGained, last.gold, last.ore));
          if (last.piece) outcome.push(RUN_TEXT.found(pieceShort(last.piece)));
          if (last.soldOnSpot > 0) outcome.push(RUN_TEXT.soldOnSpot(last.soldOnSpot));
          if (last.hpBack > 0) outcome.push(RUN_TEXT.hpBack(last.hpBack));
          if (last.levelsGained > 0) outcome.push(RUN_TEXT.levelUp(last.character.level));
          for (var _iterator = _createForOfIteratorHelperLoose(last.skillsUnlocked), _step; !(_step = _iterator()).done;) {
            var id = _step.value;
            outcome.push(RUN_TEXT.newSkill(skillName(id)));
          }
          if (last.floorCleared !== null) outcome.push(RUN_TEXT.floorCleared(last.floorCleared, last.firstClear));
          if (last.bossPerkPoints > 0) outcome.push(RUN_TEXT.bossPerk(last.bossPerkPoints));
        }
        var checkpoint = atCheckpoint(run);
        var banner = !d ? RUN_TEXT.complete : checkpoint ? run.duelsWon > 0 ? RUN_TEXT.checkpoint : RUN_TEXT.start : '';
        var shown = run.loot.gear.slice(0, RUN_PIECES_SHOWN).map(function (p) {
          return {
            text: pieceShort(p),
            piece: p
          };
        });
        if (run.loot.gear.length > RUN_PIECES_SHOWN) shown.push({
          text: RUN_TEXT.morePieces(run.loot.gear.length - RUN_PIECES_SHOWN),
          piece: null
        });
        var heal = Math.min(max - run.hp, Math.round(max * MERCHANT.potionHeal));
        var pts = c.statPoints + c.perkPoints;
        var buttons = [];
        if (d) buttons.push({
          id: 'fight',
          label: RUN_TEXT.fight(d.index + 1, d.count),
          enabled: true,
          primary: true
        });
        buttons.push({
          id: 'potion',
          label: c.inventory.potions > 0 ? RUN_TEXT.potion(Math.max(0, heal), c.inventory.potions) : RUN_TEXT.noPotion,
          enabled: c.inventory.potions > 0 && run.hp < max && !!d,
          primary: false
        });
        if (checkpoint) buttons.push({
          id: 'leave',
          label: RUN_TEXT.leave,
          enabled: true,
          primary: !d
        });else buttons.push({
          id: 'giveUp',
          label: confirmGiveUp ? RUN_TEXT.giveUpSure : RUN_TEXT.giveUp,
          enabled: true,
          primary: false
        });
        buttons.push({
          id: 'character',
          label: pts > 0 ? RUN_TEXT.characterPoints : RUN_TEXT.character,
          enabled: true,
          primary: false
        });
        var zone = zoneOf(Math.min(run.floor, CHARACTER.floorCount));
        return {
          header: d ? RUN_TEXT.header(d.floor, d.index + 1, d.count) : RUN_TEXT.headerDone,
          zoneLine: RUN_TEXT.zone(zoneName(zone.id), zoneDebuff(zone.id)),
          outcome: outcome,
          banner: banner,
          hp: run.hp,
          maxHp: max,
          hpLine: RUN_TEXT.hp(run.hp, max),
          nextLine: d ? (d.spec.kind !== 'normal' ? RUN_TEXT.boss : '') + RUN_TEXT.next(d.monster.name, d.monster.level, d.monster.maxHp) : '',
          boss: !!d && d.spec.kind !== 'normal',
          traitsLine: d && d.monster.traits.length ? RUN_TEXT.traits(d.monster.traits.map(function (tr) {
            return RUN_TEXT.trait(tr.name, tr.text);
          }).join(t('common.listJoin'))) : '',
          description: d ? d.monster.description.join(t('common.sentenceJoin')) : '',
          lootLine: RUN_TEXT.loot(run.loot.gold, run.loot.ore, run.loot.gear.length),
          pieces: shown,
          buttons: buttons
        };
      }

      /**
       * The fight page's title and tag line for the next duel (review 2: the zone-boss label and the traits were only
       * in the title, or nowhere): "Floor 25 · duel 5/5 · Mossgate Warden III" and "Zone boss · Armored · Fast".
       */
      function duelFightTexts(c) {
        var d = nextDuel(c);
        if (!d) return null;
        var tags = [];
        if (d.spec.kind === 'zoneBoss') tags.push(RUN_TEXT.tagZoneBoss);else if (d.spec.kind === 'boss') tags.push(RUN_TEXT.tagBoss);
        for (var _iterator2 = _createForOfIteratorHelperLoose(d.monster.traits), _step2; !(_step2 = _iterator2()).done;) {
          var _t = _step2.value;
          tags.push(_t.name);
        }
        return {
          title: RUN_TEXT.fightTitle(d.floor, d.index + 1, d.count, d.monster.baseName),
          tags: tags.join(' · ')
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/run-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './rarity-color.ts', './i18n.ts', './hit.ts', './ui-page.ts', './run-model.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _createClass, cclegacy, rarityColor, language, wrapText, textUnits, UI, rgba, UiPage, runView;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      rarityColor = module.rarityColor;
    }, function (module) {
      language = module.language;
    }, function (module) {
      wrapText = module.wrapText;
      textUnits = module.textUnits;
    }, function (module) {
      UI = module.UI;
      rgba = module.rgba;
      UiPage = module.UiPage;
    }, function (module) {
      runView = module.runView;
    }],
    execute: function () {
      cclegacy._RF.push({}, "3c5d7N2A/RAsJRg4BRJqwXD", "run-page", undefined); // The run page between duels: the last duel's result (and a cleared floor), HP carried, the next duel, the loot
      /** Font size of the outcome lines by how many rows they take (agent's layout): they stay in 525 .. 345. */
      var OUTCOME_FITS = [{
        size: 22,
        chars: 50,
        rows: 6
      }, {
        size: 19,
        chars: 58,
        rows: 7
      }, {
        size: 17,
        chars: 64,
        rows: 8
      }];
      /** Chinese stays at 20 or larger (smaller Chinese is hard to read on a phone). */
      var OUTCOME_FITS_ZH = [{
        size: 22,
        chars: 50,
        rows: 6
      }, {
        size: 20,
        chars: 55,
        rows: 7
      }];
      /** The monster's lines under the next duel: English at 18, Chinese at 20 (fewer units a line). */
      var SMALL = {
        en: {
          size: 18,
          traits: 60,
          desc: 64
        },
        zh: {
          size: 20,
          traits: 54,
          desc: 57
        }
      };
      var RunPage = exports('RunPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(RunPage, _UiPage);
        function RunPage(c, last, on, notice) {
          var _this;
          if (notice === void 0) {
            notice = '';
          }
          _this = _UiPage.call(this) || this;
          _this.confirmGiveUp = false;
          _this.c = c;
          _this.last = last;
          _this.on = on;
          _this.notice = notice;
          return _this;
        }

        /** Debug handle for browser checks. */
        var _proto = RunPage.prototype;
        _proto.press = function press(id) {
          if (id === 'giveUp' && !this.confirmGiveUp) {
            this.confirmGiveUp = true;
            this.refresh();
            return;
          }
          this.on[id]();
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = runView(this.c, this.last, this.confirmGiveUp);
          this.label(v.header, 34, 0, 602, UI.gold);
          this.label(wrapText(v.zoneLine, 56), 20, 0, 562, UI.dim);
          var rows = function rows(fit) {
            return v.outcome.reduce(function (n, l) {
              return n + wrapText(l, fit.chars).split('\n').length;
            }, 0) + (v.banner ? 1 : 0);
          };
          var fits = language() === 'zh' ? OUTCOME_FITS_ZH : OUTCOME_FITS;
          var fit = fits.find(function (f) {
            return rows(f) <= f.rows;
          }) || fits[fits.length - 1];
          var sm = SMALL[language() === 'zh' ? 'zh' : 'en'];
          var y = 532;
          for (var _iterator = _createForOfIteratorHelperLoose(v.outcome), _step; !(_step = _iterator()).done;) {
            var line = _step.value;
            y = this.block(wrapText(line, fit.chars), fit.size, y, UI.green, 2);
          }
          if (v.banner) this.block(wrapText(v.banner, fit.chars), fit.size, y - 4, UI.gold, 0);
          this.label(v.hpLine, 22, 0, 300, UI.text);
          if (v.nextLine) {
            var n = this.label(v.nextLine, 24, 0, 248, v.boss ? UI.red : UI.text);
            n.fontSize = Math.min(24, Math.floor(700 / (0.55 * textUnits(v.nextLine))));
            var ty = 214;
            if (v.traitsLine) {
              this.label(wrapText(v.traitsLine, sm.traits), sm.size, 0, ty, UI.red);
              ty -= 30;
            }
            var desc = wrapText(v.description, sm.desc).split('\n').slice(0, ty < 214 ? 2 : 3).join('\n');
            this.block(desc, sm.size, ty + 10, UI.dim, 0);
          }
          this.label(v.lootLine, 22, 0, 98, UI.gold);
          v.pieces.forEach(function (p, i) {
            var l = _this2.label(p.text, 20, 0, 66 - i * 25, UI.text);
            if (p.piece) l.color = rarityColor(p.piece.rarity);
          });
          var ys = [-128, -232, -322, -408];
          v.buttons.forEach(function (b, i) {
            return _this2.button(0, ys[i], 520, i === 0 ? 96 : 80, b.label, function () {
              return _this2.press(b.id);
            }, {
              enabled: b.enabled,
              primary: b.primary,
              size: i === 0 ? 32 : 24
            });
          });
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -490, UI.red);
        };
        _proto.drawExtra = function drawExtra(g) {
          var v = runView(this.c, this.last, this.confirmGiveUp);
          g.fillColor = UI.panel;
          g.roundRect(-360, 120, 720, 220, 18);
          g.fill();
          g.roundRect(-360, -40, 720, 160, 18);
          g.fill();
          g.fillColor = rgba(60, 30, 30);
          g.roundRect(-250, 318, 500, 14, 6);
          g.fill();
          g.fillColor = rgba(80, 200, 100);
          g.roundRect(-250, 318, 500 * Math.max(0, Math.min(1, v.hp / v.maxHp)), 14, 6);
          g.fill();
        };
        _createClass(RunPage, [{
          key: "view",
          get: function get() {
            return runView(this.c, this.last, this.confirmGiveUp);
          }
        }]);
        return RunPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/run-state.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _extends, cclegacy;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('copyRun', copyRun);
      cclegacy._RF.push({}, "36009JFIFJEeIwbJQSwfIqm", "run-state", undefined); // The shape of a run in progress, kept on the character (Character.run) and in the save. The rules that change it
      // are in run.ts; this file has no rules so character.ts can copy a run without importing run.ts.
      // See games/karaya/docs/components/run/USE.md.
      /** A copy that shares nothing (a run is plain data). */
      function copyRun(r) {
        return _extends({}, r, {
          plan: r.plan.map(function (d) {
            return _extends({}, d, {
              traits: d.traits.slice()
            });
          }),
          loot: {
            gold: r.loot.gold,
            ore: r.loot.ore,
            gear: r.loot.gear.map(function (p) {
              return _extends({}, p, {
                extras: p.extras.map(function (e) {
                  return _extends({}, e);
                })
              });
            })
          }
        });
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/run-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t, tn;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
      tn = module.tn;
    }],
    execute: function () {
      cclegacy._RF.push({}, "6266aWAAGFA6rEn4TJVJ0mv", "run-text", undefined);
      var RUN_TEXT = exports('RUN_TEXT', {
        header: function header(floor, duel, count) {
          return t('run.header', {
            floor: floor,
            duel: duel,
            count: count
          });
        },
        get headerDone() {
          return t('run.headerDone');
        },
        zone: function zone(name, debuff) {
          return t('run.zone', {
            name: name,
            debuff: debuff
          });
        },
        beat: function beat(name, xp, gold, ore) {
          return t('run.beat', {
            name: name,
            xp: xp,
            gold: gold,
            ore: ore
          });
        },
        found: function found(piece) {
          return t('run.found', {
            piece: piece
          });
        },
        soldOnSpot: function soldOnSpot(gold) {
          return t('run.soldOnSpot', {
            gold: gold
          });
        },
        hpBack: function hpBack(n) {
          return n > 0 ? t('run.hpBack', {
            n: n
          }) : '';
        },
        floorCleared: function floorCleared(floor, first) {
          return t(first ? 'run.floorClearedFirst' : 'run.floorCleared', {
            floor: floor
          });
        },
        bossPerk: function bossPerk(n) {
          return tn('run.bossPerk', n);
        },
        levelUp: function levelUp(level) {
          return t('run.levelUp', {
            level: level
          });
        },
        newSkill: function newSkill(name) {
          return t('run.newSkill', {
            name: name
          });
        },
        /** "Cross Cut (← → ↓)" */
        skillWithCombo: function skillWithCombo(name, combo) {
          return t('run.skillWithCombo', {
            name: name,
            combo: combo
          });
        },
        get checkpoint() {
          return t('run.checkpoint');
        },
        get start() {
          return t('run.start');
        },
        get complete() {
          return t('run.complete');
        },
        hp: function hp(_hp, max) {
          return t('run.hp', {
            hp: _hp,
            max: max
          });
        },
        next: function next(name, level, hp) {
          return t('run.next', {
            name: name,
            level: level,
            hp: hp
          });
        },
        get boss() {
          return t('run.boss');
        },
        traits: function traits(list) {
          return t('run.traits', {
            list: list
          });
        },
        /** "Armored (+25% HP)" */
        trait: function trait(name, text) {
          return t('run.trait', {
            name: name,
            text: text
          });
        },
        /** The fight page's title and the tags under the monster's HP bar. */
        fightTitle: function fightTitle(floor, duel, count, name) {
          return t('run.fightTitle', {
            floor: floor,
            duel: duel,
            count: count,
            name: name
          });
        },
        get tagBoss() {
          return t('run.tagBoss');
        },
        get tagZoneBoss() {
          return t('run.tagZoneBoss');
        },
        loot: function loot(gold, ore, pieces) {
          return t('run.loot', {
            gold: gold,
            ore: ore,
            pieces: tn('result.pieces', pieces)
          });
        },
        morePieces: function morePieces(n) {
          return t('common.morePieces', {
            n: n
          });
        },
        fight: function fight(duel, count) {
          return t('run.fight', {
            duel: duel,
            count: count
          });
        },
        potion: function potion(heal, left) {
          return t('run.potion', {
            heal: heal,
            left: left
          });
        },
        get noPotion() {
          return t('run.noPotion');
        },
        get leave() {
          return t('run.leave');
        },
        get giveUp() {
          return t('run.giveUp');
        },
        get giveUpSure() {
          return t('run.giveUpSure');
        },
        get character() {
          return t('town.character');
        },
        get characterPoints() {
          return t('town.characterPoints');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/run.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './floors.ts', './gear2.ts', './monsters.ts', './run2.ts', './floors2.ts', './i18n.ts', './names.ts', './gear.ts', './rng.ts', './run-state.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, monsterLevelForFloor, toFightOptions, copyCharacter, addWin, markFloorCleared, isBossFloor, addGold, CHARACTER, RACES, FLOORS, GEAR, MERCHANT, MONSTER_ORDER, MONSTERS, RUN, TRAIT_IDS, RUN_CONFIG, TRAITS, floorInfo, zoneOf, t, tieredMonsterName, traitName, traitText, monsterDescription, rollDrop, rollOre, MAX_ORE, sellPrice, nextInt, seedRng, copyRun;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      monsterLevelForFloor = module.monsterLevelForFloor;
      toFightOptions = module.toFightOptions;
      copyCharacter = module.copyCharacter;
      addWin = module.addWin;
      markFloorCleared = module.markFloorCleared;
      isBossFloor = module.isBossFloor;
      addGold = module.addGold;
    }, function (module) {
      CHARACTER = module.CHARACTER;
      RACES = module.RACES;
    }, function (module) {
      FLOORS = module.FLOORS;
    }, function (module) {
      GEAR = module.GEAR;
      MERCHANT = module.MERCHANT;
    }, function (module) {
      MONSTER_ORDER = module.MONSTER_ORDER;
      MONSTERS = module.MONSTERS;
    }, function (module) {
      RUN = module.RUN;
      TRAIT_IDS = module.TRAIT_IDS;
      RUN_CONFIG = module.RUN_CONFIG;
      TRAITS = module.TRAITS;
    }, function (module) {
      floorInfo = module.floorInfo;
      zoneOf = module.zoneOf;
    }, function (module) {
      t = module.t;
    }, function (module) {
      tieredMonsterName = module.tieredMonsterName;
      traitName = module.traitName;
      traitText = module.traitText;
      monsterDescription = module.monsterDescription;
    }, function (module) {
      rollDrop = module.rollDrop;
      rollOre = module.rollOre;
      MAX_ORE = module.MAX_ORE;
      sellPrice = module.sellPrice;
    }, function (module) {
      nextInt = module.nextInt;
      seedRng = module.seedRng;
    }, function (module) {
      copyRun = module.copyRun;
    }],
    execute: function () {
      exports({
        atCheckpoint: atCheckpoint,
        checkpointFloors: checkpointFloors,
        drinkPotion: drinkPotion,
        duelCount: duelCount,
        duelFightOptions: duelFightOptions,
        duelGold: duelGold,
        duelLoot: duelLoot,
        duelMonster: duelMonster,
        duelPool: duelPool,
        giveUpRun: giveUpRun,
        isCheckpointFloor: isCheckpointFloor,
        isZoneBossFloor: isZoneBossFloor,
        leaveRun: leaveRun,
        loseDuel: loseDuel,
        makePlan: makePlan,
        maxHpOf: maxHpOf,
        nextDuel: nextDuel,
        readRun: readRun,
        startRun: startRun,
        traitCount: traitCount,
        winDuel: winDuel
      });
      cclegacy._RF.push({}, "d24cag6QdNFkLONq8QqGZ49", "run", undefined);
      var fail = function fail(reason) {
        return {
          ok: false,
          reason: reason
        };
      };

      // ---- checkpoints ----

      function isCheckpointFloor(floor) {
        return Number.isInteger(floor) && floor >= 1 && floor <= CHARACTER.floorCount && (floor - 1) % RUN.checkpointEvery === 0;
      }

      /** Floors a run may start on: 1, and the floor after every boss this character has beaten. */
      function checkpointFloors(c) {
        var out = [];
        for (var f = 1; f <= CHARACTER.floorCount && f - 1 <= c.highestFloorCleared; f += RUN.checkpointEvery) out.push(f);
        return out;
      }

      /** True when the run may be left with everything kept: before the first duel of a checkpoint floor, or after the last floor. */
      function atCheckpoint(run) {
        if (run.floor > CHARACTER.floorCount) return true;
        return run.duel === 0 && isCheckpointFloor(run.floor);
      }
      function isZoneBossFloor(floor) {
        return floor > 0 && floor % RUN.zoneBossEvery === 0;
      }

      // ---- the duels of a floor ----

      /** Duels on this floor (outline: 3 to 5). */
      function duelCount(floor, config) {
        if (config === void 0) {
          config = RUN_CONFIG;
        }
        return config.duelsByPlace[(floor - 1) % config.duelsByPlace.length];
      }

      /** Traits each monster on this floor gets (outline 4.3: +1 every 25 floors). */
      function traitCount(floor) {
        return Math.floor((floor - 1) / RUN.traitEvery);
      }

      /** Hand-made non-boss monsters the earlier duels of a floor may be (its place and up to poolPlacesBack before). */
      function duelPool(floor) {
        var place = (floor - 1) % MONSTER_ORDER.length + 1;
        return MONSTER_ORDER.filter(function (id) {
          var f = MONSTERS[id].floor;
          return f <= place && f >= place - RUN.poolPlacesBack && f % CHARACTER.bossEvery !== 0;
        });
      }

      /** The duels of one floor, drawn from `rng`. */
      function makePlan(floor, rng, config) {
        if (config === void 0) {
          config = RUN_CONFIG;
        }
        var n = Math.max(1, duelCount(floor, config));
        var pool = duelPool(floor);
        var own = floorInfo(floor).monsterId;
        var out = [];
        for (var i = 0; i < n; i++) {
          var last = i === n - 1;
          var monsterId = last || pool.length === 0 ? own : pool[nextInt(rng, 0, pool.length - 1)];
          var kind = 'normal';
          if (last && isZoneBossFloor(floor)) kind = 'zoneBoss';else if (last && isBossFloor(floor)) kind = 'boss';
          var traits = [];
          for (var _t = 0; _t < traitCount(floor); _t++) traits.push(TRAIT_IDS[nextInt(rng, 0, TRAIT_IDS.length - 1)]);
          out.push({
            monsterId: kind === 'zoneBoss' ? bossMonsterId() : monsterId,
            kind: kind,
            traits: traits,
            seed: nextInt(rng, 1, 0x7ffffffe)
          });
        }
        return out;
      }

      /** The hand-made floor-10 boss: zone bosses reuse it, scaled (a guess until zone bosses are made). */
      function bossMonsterId() {
        return MONSTER_ORDER.find(function (id) {
          return MONSTERS[id].floor === CHARACTER.bossEvery;
        }) || MONSTER_ORDER[MONSTER_ORDER.length - 1];
      }
      /** A hand-made monster on a floor: the outline's growth from its own floor (as floors.ts does for floors 11+),
       * a zone boss's extra, and its traits. */
      function duelMonster(floor, spec) {
        var type = MONSTERS[spec.monsterId];
        var tier = Math.floor((floor - 1) / MONSTER_ORDER.length) + 1;
        var steps = Math.max(0, floor - type.floor);
        var hpScale = Math.pow(FLOORS.hpGrowth, steps);
        var damageScale = Math.pow(FLOORS.damageGrowth, steps);
        var level = tier > 1 ? monsterLevelForFloor(floor) : type.level;
        if (spec.kind === 'zoneBoss') {
          hpScale *= RUN.zoneBossHpScale;
          damageScale *= RUN.zoneBossDamageScale;
          level = Math.max(level, monsterLevelForFloor(floor));
        }
        for (var _iterator = _createForOfIteratorHelperLoose(spec.traits), _step; !(_step = _iterator()).done;) {
          var _t2 = _step.value;
          var d = TRAITS[_t2];
          hpScale *= d.hpScale || 1;
          damageScale *= d.damageScale || 1;
          level += d.levelAdd || 0;
        }
        var options = {
          monsterId: type.id
        };
        if (hpScale !== 1 || damageScale !== 1 || level !== type.level) options.monster = {
          level: level,
          hpScale: hpScale,
          damageScale: damageScale
        };
        var env = zoneOf(floor).environment;
        if (env && Object.keys(env).length > 0) options.environment = _extends({}, env);
        var base = tieredMonsterName(type.id, tier);
        return {
          monsterId: type.id,
          kind: spec.kind,
          name: spec.kind === 'zoneBoss' ? t('run.zoneBossName', {
            name: base
          }) : base,
          baseName: base,
          level: level,
          maxHp: Math.max(1, Math.round(type.maxHp * hpScale)),
          traits: spec.traits.map(function (id) {
            return {
              id: id,
              name: traitName(id),
              text: traitText(id)
            };
          }),
          description: monsterDescription(type.id),
          options: options
        };
      }

      /** Gold for a won duel: outline x 1.03^(floor - 1); a boss x3; the race's gold scale (Human +10%). */
      function duelGold(race, floor, kind) {
        var base = FLOORS.goldBase * Math.pow(FLOORS.goldGrowth, floor - 1) * (kind === 'normal' ? 1 : FLOORS.bossGoldMult);
        return Math.round(base * RACES[race].goldScale);
      }

      // ---- a run ----

      /** Max HP with today's stats and gear. */
      function maxHpOf(c) {
        return toFightOptions(c).maxHp;
      }
      function newRun(c, floor, seed, config) {
        var rng = {
          rng: seedRng(seed)
        };
        var plan = makePlan(floor, rng, config);
        return {
          startFloor: floor,
          floor: floor,
          duel: 0,
          plan: plan,
          hp: maxHpOf(c),
          rng: rng.rng,
          loot: {
            gold: 0,
            ore: 0,
            gear: []
          },
          duelsWon: 0,
          floorsCleared: 0
        };
      }

      /** Enters the Abyss at a checkpoint floor with full HP. `seed` fixes every duel and drop of the run. */
      function startRun(c, floor, seed, config) {
        if (config === void 0) {
          config = RUN_CONFIG;
        }
        if (c.run) return fail('already in a run');
        if (!checkpointFloors(c).includes(floor)) return fail('floor ' + floor + ' is not an open checkpoint');
        var out = copyCharacter(c);
        out.run = newRun(c, floor, Number.isFinite(seed) ? seed : 1, config);
        return {
          ok: true,
          value: out
        };
      }

      /** The duel to fight next, or null (not in a run, or the last floor is done). */
      function nextDuel(c) {
        var r = c.run;
        if (!r || r.floor > CHARACTER.floorCount || r.duel >= r.plan.length) return null;
        var spec = r.plan[r.duel];
        return {
          floor: r.floor,
          index: r.duel,
          count: r.plan.length,
          spec: spec,
          monster: duelMonster(r.floor, spec)
        };
      }

      /** createFight options of the next duel: the character, the monster, the zone, the carried HP. */
      function duelFightOptions(c) {
        var d = nextDuel(c);
        if (!d || !c.run) return null;
        return _extends({}, toFightOptions(c), d.monster.options, {
          startHp: c.run.hp
        });
      }

      /** The loot of one won duel, fixed by the duel's seed. */
      function duelLoot(race, floor, spec) {
        var rng = {
          rng: seedRng(spec.seed ^ 0x2545f491)
        };
        var find = RACES[race].findScale;
        var piece = rollDrop(rng, floor, spec.kind, find);
        var ore = rollOre(rng, floor, spec.kind, find);
        return {
          gold: duelGold(race, floor, spec.kind),
          ore: ore,
          piece: piece
        };
      }
      /**
       * A won duel: EXP now (kept whatever happens), the duel's gold, ore and piece into the run's loot, HP carried with
       * RUN.hpBackAfterWin of max HP back; after the floor's last duel the floor is cleared (a boss's first clear gives
       * a perk point) and the next floor's duels are drawn.
       */
      function winDuel(c, hpLeft, config) {
        if (config === void 0) {
          config = RUN_CONFIG;
        }
        var d = nextDuel(c);
        if (!d || !c.run) return fail('no duel to win');
        var w = addWin(c, {
          monsterLevel: d.monster.level,
          boss: d.spec.kind !== 'normal'
        });
        var out = w.character;
        var run = copyRun(c.run);
        var loot = duelLoot(c.race, d.floor, d.spec);
        run.loot.gold = Math.min(CHARACTER.goldMax, run.loot.gold + loot.gold);
        run.loot.ore = Math.min(MAX_ORE, run.loot.ore + loot.ore);
        var soldOnSpot = 0;
        if (loot.piece) {
          if (run.loot.gear.length < GEAR.runLootMax) run.loot.gear.push(loot.piece);else {
            soldOnSpot = sellPrice(loot.piece);
            run.loot.gold = Math.min(CHARACTER.goldMax, run.loot.gold + soldOnSpot);
          }
        }
        run.duelsWon += 1;
        run.duel += 1;
        var floorCleared = null;
        var firstClear = false;
        var bossPerkPoints = 0;
        if (run.duel >= run.plan.length) {
          floorCleared = d.floor;
          firstClear = d.floor > out.highestFloorCleared;
          var before = out.perkPoints;
          var m = markFloorCleared(out, d.floor);
          if (!m.ok) return m;
          out = m.value;
          bossPerkPoints = out.perkPoints - before;
          run.floorsCleared += 1;
          run.floor = d.floor + 1;
          run.duel = 0;
          var rng = {
            rng: run.rng
          };
          run.plan = run.floor <= CHARACTER.floorCount ? makePlan(run.floor, rng, config) : [];
          run.rng = rng.rng;
        }
        var max = maxHpOf(out);
        var left = Math.max(1, Math.min(max, Math.floor(Number.isFinite(hpLeft) ? hpLeft : 1)));
        var hpBack = Math.min(max - left, Math.round(max * RUN.hpBackAfterWin));
        run.hp = left + hpBack;
        out.run = run;
        return {
          ok: true,
          value: _extends({}, w, {
            character: out,
            floor: d.floor,
            monsterName: d.monster.name,
            kind: d.spec.kind,
            gold: loot.gold,
            ore: loot.ore,
            piece: soldOnSpot > 0 ? null : loot.piece,
            soldOnSpot: soldOnSpot,
            hp: run.hp,
            hpBack: hpBack,
            floorCleared: floorCleared,
            firstClear: firstClear,
            bossPerkPoints: bossPerkPoints,
            checkpoint: atCheckpoint(run),
            complete: run.floor > CHARACTER.floorCount
          })
        };
      }

      /** Drinks a healing potion between duels (MERCHANT.potionHeal of max HP). */
      function drinkPotion(c) {
        if (!c.run) return fail('not in a run');
        if (c.inventory.potions < 1) return fail('no potions');
        var max = maxHpOf(c);
        if (c.run.hp >= max) return fail('HP is full');
        var out = copyCharacter(c);
        out.inventory.potions -= 1;
        out.run.hp = Math.min(max, out.run.hp + Math.round(max * MERCHANT.potionHeal));
        return {
          ok: true,
          value: out
        };
      }
      /** Moves loot into town: gold, ore, pieces into the bag; a piece with no room in the bag is sold. */
      function bank(c, loot) {
        var out = copyCharacter(c);
        var pieces = [];
        var sold = {
          count: 0,
          gold: 0
        };
        for (var _iterator2 = _createForOfIteratorHelperLoose(loot.gear), _step2; !(_step2 = _iterator2()).done;) {
          var spec = _step2.value;
          if (out.inventory.bag.length < GEAR.bagSize) {
            var p = _extends({}, spec, {
              extras: spec.extras.map(function (e) {
                return _extends({}, e);
              }),
              id: out.inventory.nextId
            });
            out.inventory.nextId += 1;
            out.inventory.bag.push(p);
            pieces.push(p);
          } else {
            sold.count += 1;
            sold.gold += sellPrice(spec);
          }
        }
        var goldBefore = out.gold;
        out = addGold(out, loot.gold + sold.gold);
        out.inventory.ore = Math.min(MAX_ORE, out.inventory.ore + loot.ore);
        return {
          character: out,
          pieces: pieces,
          sold: sold,
          gold: out.gold - goldBefore
        };
      }
      function endRun(c, reason, lossShare) {
        if (lossShare === void 0) {
          lossShare = RUN.deathLossShare;
        }
        if (!c.run) return fail('not in a run');
        var run = c.run;
        var keep = {
          gold: run.loot.gold,
          ore: run.loot.ore,
          gear: run.loot.gear.slice()
        };
        var lost = {
          gold: 0,
          ore: 0,
          pieces: []
        };
        if (reason !== 'left') {
          var share = Math.max(0, Math.min(1, Number.isFinite(lossShare) ? lossShare : RUN.deathLossShare));
          lost.gold = Math.floor(run.loot.gold * share);
          lost.ore = Math.floor(run.loot.ore * share);
          keep.gold -= lost.gold;
          keep.ore -= lost.ore;
          // Which pieces are lost: drawn from the run's own random state (no reload changes it).
          var rng = {
            rng: run.rng ^ 0x68e31da4
          };
          var n = Math.floor(run.loot.gear.length * share);
          for (var i = 0; i < n; i++) lost.pieces.push(keep.gear.splice(nextInt(rng, 0, keep.gear.length - 1), 1)[0]);
        }
        var inTown = copyCharacter(c);
        inTown.run = null;
        var b = bank(inTown, keep);
        return {
          ok: true,
          value: {
            character: b.character,
            reason: reason,
            startFloor: run.startFloor,
            floor: Math.min(run.floor, CHARACTER.floorCount),
            floorsCleared: run.floorsCleared,
            duelsWon: run.duelsWon,
            banked: {
              gold: b.gold,
              ore: keep.ore,
              pieces: b.pieces
            },
            lost: lost,
            soldForSpace: b.sold
          }
        };
      }

      /** Leaves at a checkpoint: everything is banked (outline: "keep everything"). */
      function leaveRun(c) {
        if (!c.run) return fail('not in a run');
        if (!atCheckpoint(c.run)) return fail('you can only leave at a checkpoint');
        return endRun(c, 'left');
      }

      /** A lost duel ends the run: EXP stays (it was added duel by duel), half the loot is lost (outline).
       * `lossShare` is for what-if measurements only (core/climb.ts); the game always passes nothing. */
      function loseDuel(c, lossShare) {
        if (lossShare === void 0) {
          lossShare = RUN.deathLossShare;
        }
        return endRun(c, 'died', lossShare);
      }

      /** Giving up away from a checkpoint counts as a death (an agent's choice: the outline only lets you leave at one).
       * `lossShare` as in loseDuel (what-if measurements only). */
      function giveUpRun(c, lossShare) {
        if (lossShare === void 0) {
          lossShare = RUN.deathLossShare;
        }
        return endRun(c, 'gaveUp', lossShare);
      }

      // ---- reading a stored run (never throws; a run that cannot be legal is dropped) ----

      function isObj(v) {
        return typeof v === 'object' && v !== null && !Array.isArray(v);
      }
      function _int(v) {
        return typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : null;
      }
      function readSpec(d) {
        if (!isObj(d)) return null;
        if (typeof d.monsterId !== 'string' || !MONSTER_ORDER.includes(d.monsterId)) return null;
        if (d.kind !== 'normal' && d.kind !== 'boss' && d.kind !== 'zoneBoss') return null;
        var seed = _int(d.seed);
        if (seed === null || !Array.isArray(d.traits) || d.traits.length > 20) return null;
        var traits = [];
        for (var _iterator3 = _createForOfIteratorHelperLoose(d.traits), _step3; !(_step3 = _iterator3()).done;) {
          var _t3 = _step3.value;
          if (typeof _t3 !== 'string' || !TRAIT_IDS.includes(_t3)) return null;
          traits.push(_t3);
        }
        return {
          monsterId: d.monsterId,
          kind: d.kind,
          traits: traits,
          seed: seed | 0
        };
      }

      /**
       * The run of a loaded character, or null when there is none or it cannot be legal (an unknown monster, a floor
       * beyond the next open one, a duel past the plan...). Numbers are clamped; loot pieces are read like bag pieces
       * (core/gear.ts readPiece) and cut to GEAR.runLootMax. `readPieceSpec` is passed in to keep one piece reader.
       */
      function readRun(d, c, readPieceSpec) {
        if (!isObj(d)) return null;
        var floor = _int(d.floor);
        var startFloor = _int(d.startFloor);
        var duel = _int(d.duel);
        var hp = _int(d.hp);
        var rng = _int(d.rng);
        if (floor === null || startFloor === null || duel === null || hp === null || rng === null) return null;
        if (!isCheckpointFloor(startFloor) || startFloor - 1 > c.highestFloorCleared) return null;
        if (floor < startFloor || floor > c.highestFloorCleared + 1 || floor > CHARACTER.floorCount + 1) return null;
        if (!Array.isArray(d.plan) || d.plan.length > 10) return null;
        var plan = [];
        for (var _iterator4 = _createForOfIteratorHelperLoose(d.plan), _step4; !(_step4 = _iterator4()).done;) {
          var s = _step4.value;
          var spec = readSpec(s);
          if (!spec) return null;
          plan.push(spec);
        }
        if (floor <= CHARACTER.floorCount ? plan.length < 1 || duel < 0 || duel >= plan.length : plan.length !== 0 || duel !== 0) return null;
        if (!isObj(d.loot)) return null;
        var gold = _int(d.loot.gold);
        var ore = _int(d.loot.ore);
        if (gold === null || ore === null || !Array.isArray(d.loot.gear)) return null;
        var gear = [];
        for (var _iterator5 = _createForOfIteratorHelperLoose(d.loot.gear.slice(0, GEAR.runLootMax)), _step5; !(_step5 = _iterator5()).done;) {
          var _raw = _step5.value;
          var p = readPieceSpec(_raw);
          if (p) gear.push(p);
        }
        var won = _int(d.duelsWon);
        var cleared = _int(d.floorsCleared);
        return {
          startFloor: startFloor,
          floor: floor,
          duel: duel,
          plan: plan,
          hp: Math.max(1, Math.min(maxHpOf(c), hp)),
          rng: rng | 0,
          loot: {
            gold: Math.max(0, Math.min(CHARACTER.goldMax, gold)),
            ore: Math.max(0, Math.min(MAX_ORE, ore)),
            gear: gear
          },
          duelsWon: won === null ? 0 : Math.max(0, Math.min(100000, won)),
          floorsCleared: Math.max(0, Math.min(floor - startFloor, cleared === null ? 0 : cleared))
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/run2.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "da8cbUt9uFBbqyIvCynMB/M", "run", undefined); // Run numbers: a run is one trip into the Abyss from a checkpoint (core/run.ts). "outline" = Eric's Karaya outline
      // v0.2 section 4.1 ("Each floor = 3 to 5 duels. Every 10th floor = boss. Floor 25, 50, 75... = zone boss.
      // Checkpoints every 10 floors ... Leave any time at a checkpoint and keep everything. Die and you keep EXP but
      // lose 50% of the unbanked loot from that run.") and 4.3 ("+1 random monster trait every 25 floors"); "Eric" =
      // his prototype (docs/design/reference/eric-prototype/: a won fight gives back 30% HP). Everything else is an
      // agent's guess (games/karaya/docs/guesses.md, section 十五). See games/karaya/docs/components/run/USE.md.
      /** The game's runs (outline: 3 to 5 duels; how many on which floor is a guess). */
      var RUN_CONFIG = exports('RUN_CONFIG', {
        duelsByPlace: [3, 3, 3, 4, 4, 4, 4, 5, 5, 3]
      });
      /** The first slice's "one duel per floor", kept as data so tests and tools can still play it. */
      var SINGLE_DUEL_CONFIG = exports('SINGLE_DUEL_CONFIG', {
        duelsByPlace: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
      });
      var RUN = exports('RUN', {
        /** outline: checkpoints every 10 floors (runs start on floor 1, 11, 21 ...: the floor after a beaten boss). */
        checkpointEvery: 10,
        /** outline: floors 25, 50, 75 ... are zone bosses. */
        zoneBossEvery: 25,
        /** outline: die and lose 50% of the run's unbanked loot (gold, ore and pieces each lose this share, rounded down). */
        deathLossShare: 0.5,
        /** HP is carried from duel to duel; a won duel gives back this share of max HP (Eric's prototype: 30%). */
        hpBackAfterWin: 0.3,
        /** Duels before the last on a floor draw from the hand-made monsters of this floor's place and up to this many
         * places before it (so floor 4 can meet the rat, the bat, the goblin and the toad). */
        poolPlacesBack: 3,
        /** A zone boss is the floor-10 boss scaled to its floor, with HP and damage x these. */
        zoneBossHpScale: 1.3,
        zoneBossDamageScale: 1.1,
        /** outline 4.3: +1 random monster trait every 25 floors (floors 26-50: one, 51-75: two, ...). */
        traitEvery: 25
      });
      /** The traits a fight can already show with today's monster options (outline names armored, fast, poison, regen,
       * feint...; "brutal" is an agent's addition; poison, regen and feint need combat work: not built). */
      var TRAITS = exports('TRAITS', {
        armored: {
          hpScale: 1.25
        },
        fast: {
          levelAdd: 10
        },
        brutal: {
          damageScale: 1.2
        }
      });
      var TRAIT_IDS = exports('TRAIT_IDS', Object.keys(TRAITS));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/save-slot.ts", ['cc', './save.ts', './storage.ts'], function (exports) {
  var cclegacy, deserialize, serialize, isNewerSave, storage;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      deserialize = module.deserialize;
      serialize = module.serialize;
      isNewerSave = module.isNewerSave;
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
      /** The last unreadable save that a new save replaced (kept, never read by the game; one generation). */
      var UNREADABLE_KEY = exports('UNREADABLE_KEY', 'karaya.save.v1.unreadable');

      /** A save on this device the game cannot read: made by a newer version, or damaged (main and backup). */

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
          if (prev !== null) {
            // A good save becomes the backup; an unreadable one (newer or damaged) is set aside before it is replaced.
            if (deserialize(prev).ok) store.set(BACKUP_KEY, prev);else if (store.set(UNREADABLE_KEY, prev) === false || store.get(UNREADABLE_KEY) !== prev) return false;
          }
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

      /**
       * The saved character, or the backup if the main save is missing or bad, or null. `unreadable` says what is
       * wrong with the main save when it is there but cannot be read ('newer' wins over 'damaged'); null when it reads
       * or there is none.
       */
      function loadCharacter(store) {
        if (store === void 0) {
          store = storage;
        }
        var main = store.get(SAVE_KEY);
        var unreadable = null;
        if (main !== null) {
          var r = deserialize(main);
          if (r.ok) return {
            character: r.value,
            source: 'main',
            unreadable: null
          };
          unreadable = isNewerSave(main) ? 'newer' : 'damaged';
        }
        var backup = store.get(BACKUP_KEY);
        if (backup !== null) {
          var _r = deserialize(backup);
          if (_r.ok) return {
            character: _r.value,
            source: 'backup',
            unreadable: unreadable
          };
          if (unreadable !== 'newer') unreadable = isNewerSave(backup) ? 'newer' : 'damaged';
        }
        return {
          character: null,
          source: 'none',
          unreadable: unreadable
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

System.register("chunks:///_virtual/save.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './character2.ts', './combat.ts', './gear.ts', './run.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, cclegacy, cleanName, statPointsSpent, statPointsEarned, perkPointsSpent, APPEARANCE_KEYS, xpToNext, PERK_IDS, perkPointsEarned, SAVE_VERSION, GENDERS, RACES, CHARACTER, STAT_IDS, SKILL_UNLOCKS, PERKS, readInventory, readPiece, readRun;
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
    }, function (module) {
      readInventory = module.readInventory;
      readPiece = module.readPiece;
    }, function (module) {
      readRun = module.readRun;
    }],
    execute: function () {
      exports({
        deserialize: deserialize,
        isNewerSave: isNewerSave,
        serialize: serialize,
        validateCharacter: validateCharacter
      });
      cclegacy._RF.push({}, "11d4eval6VFRZV/xnYUsQ15", "save", undefined);

      /** Longest save string accepted (a full bag, worn gear and a run's loot are about 6 KB). */
      var MAX_SAVE_LENGTH = 200000;
      /** One step per old version: MIGRATIONS[n] turns a version-n character into a version-(n + 1) one. */
      var MIGRATIONS = {
        // 1 -> 2: gold arrives; an old character starts with none.
        1: function _(old) {
          return isObject(old) ? _extends({}, old, {
            gold: 0
          }) : old;
        },
        // 2 -> 3: gear, ore and potions arrive (an old character has none) and runs (an old character is in town).
        2: function _(old) {
          return isObject(old) ? _extends({}, old, {
            inventory: {
              equipped: {},
              bag: [],
              nextId: 1,
              ore: 0,
              potions: 0
            },
            run: null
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

      /** True if the text is a save file made by a newer version of the game (it cannot be read here, but is not damaged). */
      function isNewerSave(text) {
        if (typeof text !== 'string' || text.length > MAX_SAVE_LENGTH) return false;
        try {
          var parsed = JSON.parse(text);
          return isObject(parsed) && typeof parsed.v === 'number' && Number.isInteger(parsed.v) && parsed.v > SAVE_VERSION;
        } catch (_unused2) {
          return false;
        }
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
        var inventory = readInventory(d.inventory);
        var c = {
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
          gold: gold,
          inventory: inventory,
          run: null
        };
        c.run = readRun(d.run, c, readPieceSpec);
        return {
          ok: true,
          value: c
        };
      }

      /** A run's loot piece (no id yet): read like a bag piece. */
      function readPieceSpec(raw) {
        if (!isObject(raw)) return null;
        var p = readPiece(_extends({}, raw, {
          id: 1
        }));
        if (!p) return null;
        return {
          slot: p.slot,
          rarity: p.rarity,
          level: p.level,
          upgrade: p.upgrade,
          extras: p.extras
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

System.register("chunks:///_virtual/scene-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './scene-projection.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, project, horizonY, monsterCentre;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      project = module.project;
      horizonY = module.horizonY;
      monsterCentre = module.monsterCentre;
    }],
    execute: function () {
      exports({
        backdropLayers: backdropLayers,
        cameraNow: cameraNow,
        floorAlpha: floorAlpha,
        floorBands: floorBands,
        floorLines: floorLines,
        floorRowDepths: floorRowDepths,
        layerShift: layerShift,
        skyBands: skyBands
      });
      cclegacy._RF.push({}, "acd77uVJuVDn7D/wqm0WJ2t", "scene-model", undefined); // What the arena around the duel looks like, without the engine (tested by games/karaya/tests/scene-projection.test.ts):
      var mix = function mix(a, b, k) {
        return [0, 1, 2].map(function (i) {
          return Math.round(a[i] + (b[i] - a[i]) * k);
        });
      };

      /** Where the camera is now: a slow breathing bob, and a share of your dodge step (`dodgeShare` -1..1). */
      function cameraNow(sc, clockMs, dodgeShare) {
        return {
          x: dodgeShare * sc.dodgeFollowM,
          y: Math.sin(clockMs / sc.bobMs * Math.PI * 2) * sc.bobM
        };
      }

      /** Depths of the floor's cross lines: closer together far away (equal steps in the log of the depth). */
      function floorRowDepths(sc, level) {
        var F = sc.floor;
        var n = level === 'full' ? F.rows : F.reducedRows;
        var out = [];
        for (var i = 0; i < n; i++) out.push(F.nearZ * Math.pow(F.farZ / F.nearZ, i / n));
        return out;
      }

      /** How bright a floor line is at depth z: strong near you, fading to nothing at the far end. */
      function floorAlpha(sc, z) {
        var F = sc.floor;
        var t = Math.log(Math.max(F.nearZ, z) / F.nearZ) / Math.log(F.farZ / F.nearZ);
        return Math.max(0, Math.min(1, 1 - t)) * 0.55;
      }

      /**
       * The floor's lines: lanes along the depth (they meet at the vanishing point on the horizon), each in a few
       * pieces that fade with distance, and cross lines at floorRowDepths. Fewer of both on a slow phone.
       */
      function floorLines(sc, cam, level) {
        var F = sc.floor;
        var lanes = level === 'full' ? F.lanes : F.reducedLanes;
        var span = lanes * F.laneM;
        var out = [];
        var pieces = level === 'full' ? 4 : 2;
        var zs = [];
        for (var i = 0; i <= pieces; i++) zs.push(F.nearZ * Math.pow(F.farZ / F.nearZ, i / pieces));
        // Lanes sit symmetric around the arena's middle (x = 0), half a lane off it so none runs through the monster.
        for (var k = -lanes; k < lanes; k++) {
          var x = (k + 0.5) * F.laneM;
          for (var _i = 0; _i < pieces; _i++) {
            var a = project(sc, {
                x: x,
                y: 0,
                z: zs[_i]
              }, cam),
              b = project(sc, {
                x: x,
                y: 0,
                z: zs[_i + 1]
              }, cam);
            out.push({
              x0: a.x,
              y0: a.y,
              x1: b.x,
              y1: b.y,
              alpha: floorAlpha(sc, (zs[_i] + zs[_i + 1]) / 2),
              width: 2
            });
          }
        }
        for (var _iterator = _createForOfIteratorHelperLoose(floorRowDepths(sc, level)), _step; !(_step = _iterator()).done;) {
          var z = _step.value;
          var _a = project(sc, {
              x: -span,
              y: 0,
              z: z
            }, cam),
            _b = project(sc, {
              x: span,
              y: 0,
              z: z
            }, cam);
          out.push({
            x0: _a.x,
            y0: _a.y,
            x1: _b.x,
            y1: _b.y,
            alpha: floorAlpha(sc, z) * 0.8,
            width: 2
          });
        }
        return out;
      }

      /** The floor's colour bands from the bottom of the screen up to the horizon: darker near, hazier far. */
      function floorBands(sc, cam, bottomY) {
        var F = sc.floor,
          C = sc.colors;
        var n = 7;
        var hz = horizonY(sc, cam);
        var out = [];
        var prev = bottomY;
        for (var i = 1; i <= n; i++) {
          var z = i === n ? 1e7 : F.nearZ * Math.pow(F.farZ / F.nearZ, i / n);
          var y = i === n ? hz : Math.min(hz, project(sc, {
            x: 0,
            y: 0,
            z: z
          }, cam).y);
          out.push({
            yTop: y,
            yBottom: prev,
            rgb: mix(C.floorNear, C.floorFar, (i - 1) / (n - 1))
          });
          prev = y;
        }
        return out;
      }

      /** The sky above the horizon: bands from the glow at the horizon to the dark at the top. */
      function skyBands(sc, hz, topY) {
        var n = 6,
          out = [];
        for (var i = 0; i < n; i++) {
          var y0 = hz + (topY - hz) * i / n,
            y1 = hz + (topY - hz) * (i + 1) / n;
          out.push({
            yTop: y1,
            yBottom: y0,
            rgb: mix(sc.colors.skyHorizon, sc.colors.skyTop, Math.pow(i / (n - 1), 0.7))
          });
        }
        return out;
      }

      /** A repeatable 0..1 "random" for silhouette heights (no Math.random: the same cave every time). */
      var hash = function hash(i) {
        var v = Math.sin(i * 12.9898 + 4.1) * 43758.5453;
        return v - Math.floor(v);
      };

      /** Representative depths of the backdrop layers (their parallax is computed at this depth). */
      var LAYER_DEPTH = exports('LAYER_DEPTH', {
        ridge: 30,
        walls: 14
      });

      /**
       * The cave backdrop at the camera's rest place, back to front: a far jagged ridge across the horizon and two
       * rock walls closing in at the sides (they meet toward the vanishing point). At 'minimal' none (sky and floor only);
       * at 'reduced' the ridge only.
       */
      function backdropLayers(sc, level) {
        if (level === 'minimal') return [];
        var C = sc.colors;
        var P = function P(p) {
          var q = project(sc, p);
          return {
            x: q.x,
            y: q.y
          };
        };
        // Far ridge: peaks every 2.5 m across 60 m at depth 30, 1 to 6 m high.
        var zr = LAYER_DEPTH.ridge;
        var ridge = [P({
          x: -32,
          y: -0.5,
          z: zr
        })];
        for (var i = 0; i <= 24; i++) {
          var x = -30 + i * 2.5;
          ridge.push(P({
            x: x,
            y: 1 + 5 * hash(i) * (0.4 + 0.6 * Math.abs(x) / 30),
            z: zr
          }));
        }
        ridge.push(P({
          x: 32,
          y: -0.5,
          z: zr
        }));
        var layers = [{
          name: 'ridge',
          polys: [{
            pts: ridge,
            rgb: C.farRock,
            alpha: 255
          }]
        }];
        if (level === 'reduced') return layers;
        // Side walls 3.4 m left and right, from 7 m to 28 m deep, a ragged top 3.5 to 6 m high.
        var walls = [];
        for (var _i2 = 0, _arr = [-1, 1]; _i2 < _arr.length; _i2++) {
          var side = _arr[_i2];
          var pts = [];
          var _x = side * 3.4;
          pts.push(P({
            x: _x,
            y: -0.3,
            z: 7
          }));
          for (var _i3 = 0; _i3 <= 10; _i3++) {
            var z = 7 + 21 * _i3 / 10;
            pts.push(P({
              x: _x + side * 0.4 * hash(_i3 + 40 * side),
              y: 3.5 + 2.5 * hash(_i3 * 3 + side),
              z: z
            }));
          }
          pts.push(P({
            x: _x,
            y: -0.3,
            z: 28
          }));
          walls.push({
            pts: pts,
            rgb: C.midRock,
            alpha: 255
          });
          // A few stalagmites in front of the wall's foot.
          for (var _i4 = 0; _i4 < 3; _i4++) {
            var _z = 8 + _i4 * 5.5,
              h = 0.8 + 1.4 * hash(_i4 + 7 * side),
              bx = side * (2.6 - 0.3 * _i4);
            walls.push({
              pts: [P({
                x: bx - 0.35,
                y: 0,
                z: _z
              }), P({
                x: bx + 0.05 * side,
                y: h,
                z: _z
              }), P({
                x: bx + 0.35,
                y: 0,
                z: _z
              })],
              rgb: C.midRock,
              alpha: 255
            });
          }
        }
        layers.push({
          name: 'walls',
          polys: walls
        });
        return layers;
      }

      /** How far (design px) a backdrop layer at depth z slides on screen when the camera moves from rest to `cam`. */
      function layerShift(sc, z, cam) {
        var p = {
          x: 0,
          y: monsterCentre(sc).y,
          z: z
        };
        var a = project(sc, p),
          b = project(sc, p, cam);
        return {
          x: b.x - a.x,
          y: b.y - a.y
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/scene-projection.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        axisPoint: axisPoint,
        depthScale: depthScale,
        focal: focal,
        horizonY: horizonY,
        monsterCentre: monsterCentre,
        monsterDepth: monsterDepth,
        monsterOnScreen: monsterOnScreen,
        playerDepth: playerDepth,
        project: project,
        travel: travel,
        vanishX: vanishX
      });
      cclegacy._RF.push({}, "44dd185wgpNhLUJn0O/YsCz", "scene-projection", undefined); // The fight's drawn ("fake 3D") camera, without the engine (tested by games/karaya/tests/scene-projection.test.ts).
      // Eric, R-20261208-2121: "change the game perspective alittle bit, rightnow it's a top view, make it more
      // horizontal view, so the player can feel the strike and dodging." A camera low behind the player looks slightly
      // down the arena at the monster; world points (x across, y up, z depth from the camera, metres) become screen
      // points (design pixels, origin at the screen centre, y up) and a scale (pixels per metre at that depth).
      // Every number is in FIGHT_SCENE (config.ts). Real 3D replaces this when proper models exist.
      /** Where the camera is beyond its rest place: sideways (dodge follow) and up (breathing bob), metres. */
      var CAMERA_AT_REST = exports('CAMERA_AT_REST', {
        x: 0,
        y: 0
      });

      /** The nearest depth drawn (metres): nearer points are clamped so nothing divides by zero. */
      var NEAR = 0.05;
      var rad = function rad(deg) {
        return deg * Math.PI / 180;
      };

      /** Focal length in design pixels: half the screen height covers half the vertical field of view. */
      function focal(sc) {
        return sc.halfH / Math.tan(rad(sc.fovDeg) / 2);
      }

      /** Screen y of the optical axis, chosen so the horizon lands on sc.horizonY. */
      function axisY(sc) {
        return sc.horizonY - focal(sc) * Math.tan(rad(sc.tiltDeg));
      }

      /** The plain projection (no look-at correction). */
      function raw(sc, p, cam) {
        var t = rad(sc.tiltDeg);
        var px = p.x - cam.x,
          py = p.y - (sc.cameraHeight + cam.y),
          pz = p.z;
        var zc = pz * Math.cos(t) - py * Math.sin(t);
        var yc = py * Math.cos(t) + pz * Math.sin(t);
        var d = Math.max(NEAR, zc);
        var s = focal(sc) / d;
        return {
          x: px * s,
          y: axisY(sc) + yc * s,
          scale: s,
          depth: zc
        };
      }

      /** The point the camera keeps still on screen when it moves: the monster's body centre. */
      function monsterCentre(sc) {
        return {
          x: 0,
          y: sc.monsterHeight,
          z: sc.monsterZ
        };
      }

      /**
       * A world point on screen. When the camera moves (dodge follow, bob) it keeps looking at the monster, so the
       * monster's centre stays on the same screen spot (the 8 lines and the touch areas never move); nearer things
       * slide the other way and farther things the same way (parallax).
       */
      function project(sc, p, cam) {
        if (cam === void 0) {
          cam = CAMERA_AT_REST;
        }
        var q = raw(sc, p, cam);
        if (cam.x === 0 && cam.y === 0) return q;
        var a0 = raw(sc, monsterCentre(sc), CAMERA_AT_REST),
          a1 = raw(sc, monsterCentre(sc), cam);
        return {
          x: q.x + (a0.x - a1.x),
          y: q.y + (a0.y - a1.y),
          scale: q.scale,
          depth: q.depth
        };
      }

      /** Screen y of the horizon (the ground far away) for this camera. */
      function horizonY(sc, cam) {
        if (cam === void 0) {
          cam = CAMERA_AT_REST;
        }
        return project(sc, {
          x: 0,
          y: 0,
          z: 1e7
        }, cam).y;
      }

      /** Screen x of the vanishing point straight ahead (where the floor's depth lines meet). */
      function vanishX(sc, cam) {
        if (cam === void 0) {
          cam = CAMERA_AT_REST;
        }
        // Lines along z at any x meet where x/z -> 0: the projection of a point at the camera's x, far away.
        return project(sc, {
          x: cam.x,
          y: 0,
          z: 1e7
        }, cam).x;
      }

      /** The monster's body centre on screen and its size there: FIGHT_LAYOUT's monsterX/Y and bodyRadius come from this. */
      function monsterOnScreen(sc) {
        var c = project(sc, monsterCentre(sc));
        var ground = project(sc, {
          x: 0,
          y: 0,
          z: sc.monsterZ
        });
        return {
          x: c.x,
          y: c.y,
          radius: sc.monsterRadius * c.scale,
          groundY: ground.y
        };
      }

      /**
       * How much bigger something is drawn at camera depth `depth` than at the monster's depth (1 at the monster,
       * above 1 nearer the camera).
       */
      function depthScale(sc, depth) {
        return raw(sc, monsterCentre(sc), CAMERA_AT_REST).depth / Math.max(NEAR, depth);
      }

      /** The camera depth of the monster's centre and of the player (metres). */
      function monsterDepth(sc) {
        return raw(sc, monsterCentre(sc), CAMERA_AT_REST).depth;
      }
      function playerDepth(sc) {
        return Math.max(NEAR, sc.playerZ);
      }

      /**
       * A point travelling in a straight line in the world, given by its screen ends and camera depths (the strike of
       * a limb toward the camera): where it is on screen at progress p (0..1) and its depth. Screen motion speeds up
       * as it comes near (perspective), so a strike "comes at you". Screen points are relative to the optical axis's
       * screen spot `axis` (any point works for points given relative to it; the monster centre is close enough
       * because the camera barely tilts).
       */
      function travel(a, da, b, db, p, axis) {
        var c = p <= 0 ? 0 : p >= 1 ? 1 : p;
        var depth = da + (db - da) * c;
        var wa = (1 - c) * da,
          wb = c * db;
        return {
          x: axis.x + (wa * (a.x - axis.x) + wb * (b.x - axis.x)) / depth,
          y: axis.y + (wa * (a.y - axis.y) + wb * (b.y - axis.y)) / depth,
          depth: depth
        };
      }

      /** The screen spot of the optical axis (for travel()). */
      function axisPoint(sc) {
        return {
          x: 0,
          y: axisY(sc)
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/scene-view.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './config.ts', './scene-model.ts', './scene-projection.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _createClass, cclegacy, Graphics, Color, Node, Layers, UITransform, FIGHT_SCENE, FIGHT_LAYOUT, layerShift, LAYER_DEPTH, skyBands, backdropLayers, floorBands, floorLines, horizonY;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Graphics = module.Graphics;
      Color = module.Color;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
    }, function (module) {
      FIGHT_SCENE = module.FIGHT_SCENE;
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
    }, function (module) {
      layerShift = module.layerShift;
      LAYER_DEPTH = module.LAYER_DEPTH;
      skyBands = module.skyBands;
      backdropLayers = module.backdropLayers;
      floorBands = module.floorBands;
      floorLines = module.floorLines;
    }, function (module) {
      horizonY = module.horizonY;
    }],
    execute: function () {
      cclegacy._RF.push({}, "cc39dpyC9VGir9Is3dIAQ9V", "scene-view", undefined);
      var rgba = function rgba(c, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(c[0], c[1], c[2], Math.max(0, Math.min(255, Math.round(a))));
      };
      function graphicsNode(parent, name) {
        var n = new Node(name);
        n.layer = Layers.Enum.UI_2D;
        n.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
        parent.addChild(n);
        return n.addComponent(Graphics);
      }

      /** A segment cut to the design screen (nothing drawn into the dark bands of a tall phone). */
      function clipToScreen(x0, y0, x1, y1) {
        var t0 = 0,
          t1 = 1;
        var dx = x1 - x0,
          dy = y1 - y0;
        var edges = [[-dx, x0 + FIGHT_LAYOUT.halfW + 40], [dx, FIGHT_LAYOUT.halfW + 40 - x0], [-dy, y0 + FIGHT_LAYOUT.halfH], [dy, FIGHT_LAYOUT.halfH - y0]];
        for (var _i = 0, _edges = edges; _i < _edges.length; _i++) {
          var _edges$_i = _edges[_i],
            p = _edges$_i[0],
            q = _edges$_i[1];
          if (p === 0) {
            if (q < 0) return null;
            continue;
          }
          var r = q / p;
          if (p < 0) {
            if (r > t1) return null;
            if (r > t0) t0 = r;
          } else {
            if (r < t0) return null;
            if (r < t1) t1 = r;
          }
        }
        return [x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1];
      }

      /** A polygon cut to lo <= y <= hi (the design screen's height; the walls reach far above it). */
      function clipPolyY(pts, lo, hi) {
        var cut = function cut(inp, inside, edge) {
          var out = [];
          for (var i = 0; i < inp.length; i++) {
            var a = inp[i],
              b = inp[(i + 1) % inp.length];
            var ia = inside(a.y),
              ib = inside(b.y);
            if (ia) out.push(a);
            if (ia !== ib) {
              var t = (edge - a.y) / (b.y - a.y);
              out.push({
                x: a.x + (b.x - a.x) * t,
                y: edge
              });
            }
          }
          return out;
        };
        return cut(cut(pts, function (y) {
          return y <= hi;
        }, hi), function (y) {
          return y >= lo;
        }, lo);
      }
      var SceneView = exports('SceneView', /*#__PURE__*/function () {
        function SceneView() {
          /** Sky (static), the backdrop layers (drawn once, moved for parallax), floor (redrawn when the camera moves), vignette (static). */
          this.sky = void 0;
          this.layers = [];
          this.floor = void 0;
          this.vignette = void 0;
          this.level = null;
          this.lastCam = null;
        }
        var _proto = SceneView.prototype;
        /** `parent` = the arena (it shakes); `top` = the page root, for the vignette over the arena and under the labels. */
        _proto.build = function build(parent, top) {
          // Back to front: sky, far ridge, floor, the walls standing on the floor, vignette.
          this.sky = graphicsNode(parent, 'scene-sky');
          this.layers.push({
            name: 'ridge',
            g: graphicsNode(parent, 'scene-ridge')
          });
          this.floor = graphicsNode(parent, 'scene-floor');
          this.layers.push({
            name: 'walls',
            g: graphicsNode(parent, 'scene-walls')
          });
          this.vignette = graphicsNode(top, 'scene-vignette');
          this.drawSky();
          this.drawVignette();
        }

        /** The vignette's node (the page keeps it just over the arena, under the bars and labels). */;
        /** Once per frame with the camera now and the effects level (a slow phone drops layers and floor lines). */
        _proto.update = function update(camNow, level) {
          // On a slow phone the camera does not bob, so the floor is only redrawn while a dodge moves the camera.
          var cam = level === 'full' ? camNow : {
            x: camNow.x,
            y: 0
          };
          if (level !== this.level) {
            this.drawLayers(level);
            this.level = level;
            this.lastCam = null;
          }
          for (var _iterator = _createForOfIteratorHelperLoose(this.layers), _step; !(_step = _iterator()).done;) {
            var l = _step.value;
            var s = layerShift(FIGHT_SCENE, LAYER_DEPTH[l.name], cam);
            l.g.node.setPosition(s.x, s.y, 0);
          }
          var last = this.lastCam;
          if (last && Math.abs(last.x - cam.x) < 1e-4 && Math.abs(last.y - cam.y) < 1e-4) return;
          this.lastCam = _extends({}, cam);
          this.drawFloor(cam, level);
        };
        _proto.fillBands = function fillBands(g, bands, halfW) {
          for (var _iterator2 = _createForOfIteratorHelperLoose(bands), _step2; !(_step2 = _iterator2()).done;) {
            var b = _step2.value;
            if (b.yTop <= b.yBottom) continue;
            g.fillColor = rgba(b.rgb);
            g.rect(-halfW, b.yBottom, halfW * 2, b.yTop - b.yBottom + 1);
            g.fill();
          }
        };
        _proto.drawSky = function drawSky() {
          var g = this.sky,
            hz = horizonY(FIGHT_SCENE);
          g.clear();
          // Overscan: the arena shakes and the camera bobs, so the sky reaches a little past the edges.
          // Exactly the design height (a tall phone shows the page's dark bands above and below, as on every page).
          this.fillBands(g, skyBands(FIGHT_SCENE, hz - 30, FIGHT_LAYOUT.halfH), FIGHT_LAYOUT.halfW + 40);
          // A faint glow over the abyss at the horizon.
          for (var i = 0; i < 5; i++) {
            g.fillColor = rgba(FIGHT_SCENE.colors.glow, 18 - i * 3);
            g.ellipse(0, hz, 160 + i * 70, 22 + i * 12);
            g.fill();
          }
        };
        _proto.drawLayers = function drawLayers(level) {
          var polys = {};
          for (var _iterator3 = _createForOfIteratorHelperLoose(backdropLayers(FIGHT_SCENE, level)), _step3; !(_step3 = _iterator3()).done;) {
            var l = _step3.value;
            polys[l.name] = l.polys;
          }
          var _loop = function _loop() {
            var l = _step4.value;
            var g = l.g;
            g.clear();
            for (var _iterator5 = _createForOfIteratorHelperLoose(polys[l.name] || []), _step5; !(_step5 = _iterator5()).done;) {
              var p = _step5.value;
              var _pts = clipPolyY(p.pts, -FIGHT_LAYOUT.halfH, FIGHT_LAYOUT.halfH);
              if (_pts.length < 3) continue;
              g.fillColor = rgba(p.rgb, p.alpha);
              _pts.forEach(function (q, i) {
                return i === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y);
              });
              g.close();
              g.fill();
            }
            // A lighter rim along the ridge top reads as rock lit from the abyss below the horizon.
            if (l.name === 'ridge' && polys.ridge) {
              g.strokeColor = rgba(FIGHT_SCENE.colors.glow, 70);
              g.lineWidth = 2;
              var pts = polys.ridge[0].pts;
              for (var i = 1; i < pts.length - 1; i++) i === 1 ? g.moveTo(pts[i].x, pts[i].y) : g.lineTo(pts[i].x, pts[i].y);
              g.stroke();
            }
          };
          for (var _iterator4 = _createForOfIteratorHelperLoose(this.layers), _step4; !(_step4 = _iterator4()).done;) {
            _loop();
          }
        };
        _proto.drawFloor = function drawFloor(cam, level) {
          var g = this.floor;
          g.clear();
          this.fillBands(g, floorBands(FIGHT_SCENE, cam, -FIGHT_LAYOUT.halfH), FIGHT_LAYOUT.halfW + 40);
          g.lineWidth = 2;
          for (var _iterator6 = _createForOfIteratorHelperLoose(floorLines(FIGHT_SCENE, cam, level)), _step6; !(_step6 = _iterator6()).done;) {
            var s = _step6.value;
            if (s.alpha <= 0.01) continue;
            var c = clipToScreen(s.x0, s.y0, s.x1, s.y1);
            if (!c) continue;
            g.strokeColor = rgba(FIGHT_SCENE.colors.floorLine, 255 * s.alpha * 0.8);
            g.moveTo(c[0], c[1]);
            g.lineTo(c[2], c[3]);
            g.stroke();
          }
        }

        /** A soft dark frame: stacked see-through borders, darkest at the edge. */;
        _proto.drawVignette = function drawVignette() {
          var g = this.vignette;
          g.clear();
          var steps = 8,
            w = 22;
          for (var i = 0; i < steps; i++) {
            var inset = i * w + w / 2;
            g.strokeColor = rgba(FIGHT_SCENE.colors.vignette, 70 * Math.pow(1 - i / steps, 1.6));
            g.lineWidth = w;
            g.rect(-FIGHT_LAYOUT.halfW + inset, -FIGHT_LAYOUT.halfH + inset, (FIGHT_LAYOUT.halfW - inset) * 2, (FIGHT_LAYOUT.halfH - inset) * 2);
            g.stroke();
          }
        };
        _proto.destroy = function destroy() {
          for (var _i2 = 0, _arr = [this.sky, this.floor, this.vignette].concat(this.layers.map(function (l) {
              return l.g;
            })); _i2 < _arr.length; _i2++) {
            var g = _arr[_i2];
            if (g && g.node.isValid) g.node.destroy();
          }
        };
        _createClass(SceneView, [{
          key: "vignetteNode",
          get: function get() {
            return this.vignette.node;
          }
        }]);
        return SceneView;
      }());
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
      // SkillEffects), not code per skill. Names, effect words and upgrade words are texts by id (skill.<id>.name,
      // .effect, .upgrade in core/data/text-en.ts and text-zh.ts; core/names.ts reads them).
      var SKILLS = exports('SKILLS', [{
        id: 'crossCut',
        unlockLevel: 3,
        // outline 3.3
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
        unlockLevel: 5,
        // outline 3.3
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
        unlockLevel: 8,
        // outline 3.3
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
        unlockLevel: 12,
        // outline 3.3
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
        unlockLevel: 18,
        // outline 3.3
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
        unlockLevel: 25,
        // outline 3.3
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
        unlockLevel: 30,
        // outline 3.3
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
        unlockLevel: 40,
        // outline 3.3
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
        unlockLevel: 60,
        // outline 3.3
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
        unlockLevel: 90,
        // outline 3.3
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
      // player's fight should last. ALL are guesses (an agent's, re-stated 2026-12-08 for the counter of Eric's
      // R-20261208-2216/2227 and his 2.5 s rhythm), not Eric's words. They assume a FRESH LEVEL-1 CHARACTER WITH NO
      // UPGRADES (all three MVP skills at rank 1, no perks); leveling shifts them. Measured at 1x (BALANCE_SPEED): the
      // game is meant to be playable at normal speed now ("It's difficult for ordinary players to react", Eric), so
      // floors 1 to 3 must be comfortable for a beginner at 1x. Checked by tests/balance-targets.test.ts and
      // tools/balance.ts.
      /** Game speed the targets are measured at (the fight page's default, pages/fight/config.ts FIGHT_SPEED). */
      var BALANCE_SPEED = exports('BALANCE_SPEED', 1);

      /** Tolerances the balance test allows around each range (reduced fight count, any seed). */
      var TARGET_TOLERANCE = exports('TARGET_TOLERANCE', {
        winShare: 0.12,
        lengthMs: 8000
      });
      var WIN_TARGETS = exports('WIN_TARGETS', {
        // floors 1-3: a beginner at 1x wins almost always (Eric: ordinary players must manage)
        mossRat: {
          win: {
            beginner: [0.9, 1],
            average: [0.97, 1],
            expert: [0.99, 1]
          },
          length: {
            profile: 'average',
            ms: [15000, 40000]
          }
        },
        caveBat: {
          win: {
            beginner: [0.9, 1],
            average: [0.97, 1],
            expert: [0.99, 1]
          },
          length: {
            profile: 'average',
            ms: [15000, 40000]
          }
        },
        caveGoblin: {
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
        // floors 4-6: the beginner starts to lose; the average player still wins
        sporeToad: {
          win: {
            beginner: [0.8, 0.97],
            average: [0.95, 1],
            expert: [0.98, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        tunnelSpider: {
          win: {
            beginner: [0.3, 0.55],
            average: [0.93, 1],
            expert: [0.98, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        stoneGolem: {
          win: {
            beginner: [0.45, 0.7],
            average: [0.93, 1],
            expert: [0.98, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 40000]
          }
        },
        // floors 7-9: feints and mixed attack kinds; the beginner mostly loses, the average player starts to
        hollowKnight: {
          win: {
            beginner: [0.35, 0.6],
            average: [0.9, 1],
            expert: [0.97, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 45000]
          }
        },
        deepSerpent: {
          win: {
            beginner: [0.1, 0.3],
            average: [0.78, 0.93],
            expert: [0.95, 1]
          },
          length: {
            profile: 'average',
            ms: [15000, 40000]
          }
        },
        abyssWraith: {
          win: {
            beginner: [0, 0.1],
            average: [0.5, 0.7],
            expert: [0.95, 1]
          },
          length: {
            profile: 'average',
            ms: [20000, 45000]
          }
        },
        // floor 10 boss: hard for a fresh level-1 character: the average player does not win, the expert about half
        mossgateWarden: {
          win: {
            beginner: [0, 0.05],
            average: [0, 0.1],
            expert: [0.4, 0.65]
          },
          length: {
            profile: 'expert',
            ms: [55000, 90000]
          }
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/text-en.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "db1c2ESyqlDCLiliR1csNO2", "text-en", undefined);
      // Every player-facing text of Karaya in English, by key (core/i18n.ts reads it; core/names.ts makes the keys of
      // data names from their ids). Keys are grouped by a prefix per page or data file. A `{name}` is filled by t();
      // a key ending in `.one` is the English singular form used by tn() when the count is 1 (Chinese has none).
      // Every key here must be in text-zh.ts too (tests/i18n.test.ts). How to add a text:
      // games/karaya/docs/components/i18n/USE.md.
      var TEXT_EN = exports('TEXT_EN', {
        // ---- monsters: monster.<id>.name / .desc / .attack.<attackId> / .stage.<index> (core/names.ts) ----
        "monster.tiered": "{name} {tier}",
        "monster.mossRat.name": "Moss Rat",
        "monster.mossRat.desc": "Bites from the four straight sides only (up, down, left, right), one bite at a time.\nIt guards one side and turns that guard clockwise around itself: strike the side it just left.",
        "monster.mossRat.attack.bite": "Bite",
        "monster.caveBat.name": "Cave Bat",
        "monster.caveBat.desc": "Swoops from the corners, often twice: the second swoop always comes from the opposite corner.\nIts rhythm is uneven. It covers its top or its bottom, never its middle: stab it.",
        "monster.caveBat.attack.swoop": "Swoop",
        "monster.caveBat.attack.crossA": "Double swoop",
        "monster.caveBat.attack.crossA2": "Double swoop (back)",
        "monster.caveBat.attack.crossB": "Double swoop",
        "monster.caveBat.attack.crossB2": "Double swoop (back)",
        "monster.caveGoblin.name": "Cave Goblin",
        "monster.caveGoblin.desc": "Cuts from the sides and likes to feint: when its pose jumps from left to right (or back), the cut comes from the new side.\nHitting its shield makes it bash back at once. Hit where its shield is not.",
        "monster.caveGoblin.attack.cut": "Cut",
        "monster.caveGoblin.attack.trickCut": "Trick cut",
        "monster.caveGoblin.attack.shieldBash": "Shield bash",
        "monster.sporeToad.name": "Spore Toad",
        "monster.sporeToad.desc": "Its belly slam is heavy: a plain block costs a lot of stamina, so counter or dodge it.\nIt spits spores low (purple): that cannot be blocked: counter it or dodge.\nIts belly (the centre) is always covered: slash its sides.",
        "monster.sporeToad.attack.slam": "Belly slam",
        "monster.sporeToad.attack.spit": "Spore spit",
        "monster.tunnelSpider.name": "Tunnel Spider",
        "monster.tunnelSpider.desc": "Bites twice from any side, quickly one after another, then sweeps a leg across low: that sweep cannot be dodged, block it.\nShoots web from above (purple): counter it or dodge.\nIt covers either its four straight sides or its four corners and swaps every time: strike the other kind.",
        "monster.tunnelSpider.attack.bite": "Bite",
        "monster.tunnelSpider.attack.triple1": "Triple bite",
        "monster.tunnelSpider.attack.triple2": "Triple bite",
        "monster.tunnelSpider.attack.triple3": "Leg sweep",
        "monster.tunnelSpider.attack.web": "Web",
        "monster.stoneGolem.name": "Stone Golem",
        "monster.stoneGolem.desc": "Slow, heavy punches from above; blocking them costs double stamina. Its arm sweep from the side cannot be dodged: block or counter it. Its guard is wide: three sides and the centre.\nWhen it raises both arms (purple, a long pose) it drops its whole guard: hit it, then counter or dodge the slam, which cannot be blocked.\nStone does not bleed.",
        "monster.stoneGolem.attack.punch": "Punch",
        "monster.stoneGolem.attack.armSweep": "Arm sweep",
        "monster.stoneGolem.attack.slam": "Ground slam",
        "monster.hollowKnight.name": "Hollow Knight",
        "monster.hollowKnight.desc": "A trained swordsman: its guard covers a quarter of its body and turns clockwise; the side opposite its guard is always open.\nHit the same side twice and it covers it; hit its guard and it answers with a quick pommel strike.\nCuts from any side, sometimes feints, and cuts twice left-right.",
        "monster.hollowKnight.attack.cut": "Cut",
        "monster.hollowKnight.attack.twinCut": "Twin cut",
        "monster.hollowKnight.attack.twinCut2": "Twin cut",
        "monster.hollowKnight.attack.pommel": "Pommel strike",
        "monster.deepSerpent.name": "Deep Serpent",
        "monster.deepSerpent.desc": "Lunges low from below and feints often.\nIts coil from the side (white) can only be countered: a plain block is crushed and a dodge does not get away. Slash along its line while it coils.\nIt keeps its head (top) covered; its low body is always open.",
        "monster.deepSerpent.attack.lunge": "Lunge",
        "monster.deepSerpent.attack.coil": "Coil",
        "monster.abyssWraith.name": "Abyss Wraith",
        "monster.abyssWraith.desc": "Most of its claws are feints: wait for the second pose. Its void grasp (purple) cannot be blocked: dodge.\nIt covers all but two sides and moves its guard almost every breath; it covers a side you hit twice.\nA countered wraith stays stunned almost twice as long: countering is the way to beat it. It has no blood to bleed.",
        "monster.abyssWraith.attack.claw": "Claw",
        "monster.abyssWraith.attack.grasp": "Void grasp",
        "monster.mossgateWarden.name": "Mossgate Warden",
        "monster.mossgateWarden.desc": "Boss of the first ten floors. First stage: halberd sweeps from the sides (some feinted; no dodge escapes a sweep: block or counter it), a thrust from above that can only be countered (white), and a pommel answer when you hit its guard, which turns clockwise.\nAt half health it enrages: faster, strings of three blows, a ground quake from below (purple: dodge) and a guard that jumps and covers what you repeat.\nSave stamina for the second stage and counter the thrust: it leaves the Warden open for a long time.",
        "monster.mossgateWarden.stage.0": "Warden",
        "monster.mossgateWarden.attack.sweep": "Halberd sweep",
        "monster.mossgateWarden.attack.thrust": "Thrust",
        "monster.mossgateWarden.attack.pommel": "Pommel strike",
        "monster.mossgateWarden.stage.1": "Enraged",
        "monster.mossgateWarden.attack.fury1": "Fury",
        "monster.mossgateWarden.attack.fury2": "Fury",
        "monster.mossgateWarden.attack.fury3": "Fury",
        "monster.mossgateWarden.attack.quake": "Ground quake",
        "monster.trainingDummy.name": "Training Dummy",
        "monster.trainingDummy.desc": "A straw dummy on a post. It only strikes when the lesson says so, and it hits very softly.",
        "monster.trainingDummy.attack.swing": "Swing",
        "monster.trainingDummy.attack.purple": "Purple strike",
        "monster.trainingDummy.attack.sweep": "Sweep",
        "monster.trainingDummy.attack.white": "Heavy thrust",
        "monster.trainingDummy.attack.feint": "Trick swing",
        // ---- races, genders, stats (data/character.ts ids) ----
        "race.human.name": "Human",
        "race.human.perk": "+10% EXP and gold from all sources",
        "race.human.weakness": "No special resistances",
        "race.human.style": "All-rounder, best for beginners",
        "race.orc.name": "Orc",
        "race.orc.perk": "+15% max HP; \"Rage\": +damage when below 30% HP",
        "race.orc.weakness": "-10% stamina regen",
        "race.orc.style": "Heavy hitter, tanky",
        "race.elf.name": "Elf",
        "race.elf.perk": "+10% dodge window; faster magic recharge",
        "race.elf.weakness": "-10% max HP",
        "race.elf.style": "Fast, precise, magic",
        "race.lizardfolk.name": "Lizardfolk",
        "race.lizardfolk.perk": "Immune to poison; slow HP regen in combat",
        "race.lizardfolk.weakness": "Takes more damage on cold floors",
        "race.lizardfolk.style": "Survivor, long runs",
        "race.dwarf.name": "Dwarf",
        "race.dwarf.perk": "+15% armor; +20% treasure/material find",
        "race.dwarf.weakness": "Slower dodge",
        "race.dwarf.style": "Defensive, treasure hunter",
        "gender.male": "Male",
        "gender.female": "Female",
        "stat.str": "STR",
        "stat.agi": "AGI",
        "stat.vit": "VIT",
        "stat.end": "END",
        "stat.int": "INT",
        // ---- skills and perks (data/skills.ts, data/combat.ts PERKS ids; the outline's words) ----
        "skill.crossCut.name": "Cross Cut",
        "skill.crossCut.effect": "Heavy slash, ignores 1 guard direction",
        "skill.crossCut.upgrade": "+15% damage/rank",
        "skill.piercingThrust.name": "Piercing Thrust",
        "skill.piercingThrust.effect": "3 fast stabs, high crit",
        "skill.piercingThrust.upgrade": "+5% crit/rank",
        "skill.risingMoon.name": "Rising Moon",
        "skill.risingMoon.effect": "Launch strike, stuns 1 s",
        "skill.risingMoon.upgrade": "+0.3 s stun/rank",
        "skill.shieldBreaker.name": "Shield Breaker",
        "skill.shieldBreaker.effect": "Removes 2 guard directions for 3 s",
        "skill.shieldBreaker.upgrade": "+1 s/rank",
        "skill.whirlwind.name": "Whirlwind",
        "skill.whirlwind.effect": "Hits all 8 sides at once",
        "skill.whirlwind.upgrade": "+10% damage/rank",
        "skill.bleedingEdge.name": "Bleeding Edge",
        "skill.bleedingEdge.effect": "Bleed damage over 5 s",
        "skill.bleedingEdge.upgrade": "+bleed/rank",
        "skill.ironWall.name": "Iron Wall",
        "skill.ironWall.effect": "3 s perfect block on all sides",
        "skill.ironWall.upgrade": "+0.5 s/rank",
        "skill.arcaneBlade.name": "Arcane Blade",
        "skill.arcaneBlade.effect": "Magic damage (scales with INT)",
        "skill.arcaneBlade.upgrade": "+INT scaling",
        "skill.executioner.name": "Executioner",
        "skill.executioner.effect": "Huge damage to enemies below 25% HP",
        "skill.executioner.upgrade": "+threshold",
        "skill.abyssBreaker.name": "Abyss Breaker",
        "skill.abyssBreaker.effect": "Ultimate: big damage, 1 per fight",
        "skill.abyssBreaker.upgrade": "+damage",
        "perk.quickHands.name": "Quick Hands",
        // ---- zones and traits (data/floors.ts ZONES ids, data/run.ts TRAITS ids) ----
        "zone.1.name": "Mossy Entrance",
        "zone.1.debuff": "none (tutorial)",
        "zone.2.name": "Fungal Caverns",
        "zone.2.debuff": "Spore mist: -10% stamina regen",
        "zone.3.name": "Drowned Halls",
        "zone.3.debuff": "Wet: slower dodge",
        "zone.4.name": "Frost Depths",
        "zone.4.debuff": "Cold: stamina cost +15%",
        "zone.5.name": "Burning Forge",
        "zone.5.debuff": "Heat: lose small HP over time",
        "zone.6.name": "Poison Marsh",
        "zone.6.debuff": "Poison each hit received",
        "zone.7.name": "Shadow Labyrinth",
        "zone.7.debuff": "Darkness: wind-up flashes shorter",
        "zone.8.name": "Crystal Spires",
        "zone.8.debuff": "Reflected magic damage",
        "zone.9.name": "Bone Kingdom",
        "zone.9.debuff": "Enemies revive once at 20% HP",
        "zone.10.name": "Heart of the Abyss",
        "zone.10.debuff": "All of the above, mixed",
        "trait.armored.name": "Armored",
        "trait.armored.text": "+25% HP",
        "trait.fast.name": "Fast",
        "trait.fast.text": "strikes sooner (as if 10 levels higher)",
        "trait.brutal.name": "Brutal",
        "trait.brutal.text": "+20% damage",
        // ---- gear (data/gear.ts ids) ----
        "gear.rarity.common": "Common",
        "gear.rarity.rare": "Rare",
        "gear.rarity.epic": "Epic",
        "gear.rarity.legendary": "Legendary",
        "gear.rarity.abyssal": "Abyssal",
        "gear.slot.weapon": "Weapon",
        "gear.slot.armor": "Armor",
        "gear.slot.helmet": "Helmet",
        "gear.slot.gloves": "Gloves",
        "gear.slot.boots": "Boots",
        "gear.slot.ring": "Ring",
        "gear.item.weapon": "Sword",
        "gear.item.armor": "Mail",
        "gear.item.helmet": "Helm",
        "gear.item.gloves": "Gloves",
        "gear.item.boots": "Boots",
        "gear.item.ring": "Ring",
        "gear.material.0": "Rusty",
        "gear.material.1": "Fungal",
        "gear.material.2": "Drowned",
        "gear.material.3": "Frost",
        "gear.material.4": "Forged",
        "gear.material.5": "Marsh",
        "gear.material.6": "Shadow",
        "gear.material.7": "Crystal",
        "gear.material.8": "Bone",
        "gear.material.9": "Heartstone",
        "gear.itemName": "{material} {item}",
        "gear.upgraded": "{name} +{n}",
        "gear.stat.hp": "Max HP",
        "gear.stat.stamina": "Max stamina",
        "gear.stat.slash": "Slash damage",
        "gear.stat.stab": "Stab damage",
        "gear.stat.skill": "Skill damage",
        "gear.stat.crit": "Crit chance",
        "gear.stat.armor": "Armor",
        "gear.stat.regen": "Stamina regen",
        "gear.stat.dodge": "Dodge time",
        "gear.statPct": "{value}% {stat}",
        "gear.statFlat": "{value} {stat}",
        // ---- shared words ----
        "common.close": "Close",
        "common.back": "Back",
        "common.backToTown": "Back to town",
        "common.page": "Page {n} / {of}",
        "common.saveFailed": "Could not save on this device.",
        "common.morePieces": "... and {n} more",
        // ---- gear lines (pages/common/gear-text.ts, core/gear.ts) ----
        "gear.empty": "(empty)",
        "gear.itemLevel": "item level {level}",
        "gear.rarityLine": "{rarity} · item level {level}",
        "gear.short": "{rarity} {name}",
        "gear.number.maxHp": "Max HP",
        "gear.number.maxStamina": "Max stamina",
        "gear.number.slash": "Slash damage",
        "gear.number.stab": "Stab damage",
        "gear.number.skill": "Skill damage",
        "gear.number.crit": "Crit chance bonus",
        "gear.number.armor": "Damage taken",
        "gear.number.regen": "Stamina regen",
        "gear.number.dodge": "Dodge time",
        "gear.change": "{label} {before} -> {after} ({diff})",
        "gear.noChange": "No change to your fight numbers.",
        "gear.wornNow": "Worn now",
        "gear.inBag": "In the bag",
        // ---- What's new (pages/common/whats-new*.ts; the entries themselves are in core/data/changes.ts) ----
        "whatsnew.stamp": "Karaya build {n} · {date} PT",
        "whatsnew.stampNone": "Karaya",
        "whatsnew.entryHeader": "Build {n} · {date}",
        "whatsnew.button": "What's new",
        "whatsnew.title": "What's new  (paused)",
        "whatsnew.pageOf": "Newest first · page {n} of {of}",
        "whatsnew.newestFirst": "Newest first",
        "whatsnew.newer": "Newer",
        "whatsnew.older": "Older",
        // ---- phone held sideways (pages/common/upright-cover.ts) ----
        "upright.text": "Turn your phone\nupright",
        // ---- sound switch (platform/audio-settings.ts) ----
        "sound.off": "Sound: off",
        "sound.on": "Sound: on · {pct}%",
        // ---- home page (pages/home) ----
        "home.subtitle": "Floors of the Abyss",
        "home.saveLine": "{name} · {race} · level {level} · deepest floor {floor}",
        "home.replaceQuestion": "Start a new game?\nYour character {name} (level {level}) will be replaced\nwhen the new one is created.",
        "home.confirmNew": "Yes, new game",
        "home.keepIt": "No, keep it",
        "home.wait": "No, wait",
        "home.continue": "Continue",
        "home.new": "New game",
        "home.howToPlay": "How to play",
        "home.unreadable.newer": "A save from a newer version of the game is on this device.\nThis version cannot open it.",
        "home.unreadable.damaged": "The save on this device is damaged\nand cannot be opened.",
        "home.unreadable.question": "Start a new game?\nThe save this version cannot open will be set aside\n(kept on this device) and replaced.",
        "home.loadedBackupNewer": "Your save is from a newer version of the game: the one before it was loaded.",
        "home.loadedBackupDamaged": "Your last save was damaged: the one before it was loaded.",
        // ---- character creation (pages/create) ----
        "create.title": "Create your character",
        "create.name": "Name",
        "create.placeholder": "Your name",
        "create.defaultName": "Adventurer",
        "create.cardTitle": "{name} · {style}",
        "create.perk": "Perk: {perk}",
        "create.weakness": "Weakness: {weakness}",
        "create.part.face": "Face",
        "create.part.hair": "Hair",
        "create.part.skin": "Skin / scales",
        "create.part.outfit": "Outfit",
        "create.enter": "Enter the Abyss",
        "create.badName": "Name: 1 to {max} letters, at least one you can see",
        "create.cannot": "Cannot create this character ({reason})",
        "common.listJoin": ", ",
        // ---- result page (pages/result) ----
        "result.titleLeft": "Back in Karaya",
        "result.titleDied": "You fell",
        "result.titleGaveUp": "You gave up",
        "result.reached": "From floor {start} to floor {floor}: {cleared} cleared, {duels} won.",
        "result.floorsCleared": "{n} floors",
        "result.floorsCleared.one": "{n} floor",
        "result.duelsWon": "{n} duels",
        "result.duelsWon.one": "{n} duel",
        "result.pieces": "{n} pieces",
        "result.pieces.one": "{n} piece",
        "result.expKept": "You keep all the EXP you won.",
        "result.banked": "Banked: {gold} gold, {ore} ore, {pieces}.",
        "result.lost": "Lost (half the run's loot): {gold} gold, {ore} ore, {pieces}.",
        "result.lostPieces": "Pieces lost: {names}",
        "result.newPieces": "New in your bag: {names}",
        "result.soldForSpace": "Your bag was full: {pieces} sold for {gold} gold.",
        "result.town": "Town",
        "result.again": "Abyss gate (floor {floor})",
        "result.saveFailed": "Could not save on this device. Progress since the last save may be lost.",
        "result.stuck": "Stuck?",
        "result.tipJoin": " ",
        "result.tipEarlier": "Start from floor {floor} at the Abyss gate for EXP and loot, and come back stronger.",
        "result.tipPoints": "You have {n} unspent points: spend them on the Character page.",
        "result.tipPoints.one": "You have {n} unspent point: spend it on the Character page.",
        "result.tipGear": "Upgrade your gear at the blacksmith and take potions from the merchant.",
        "result.tipSlow": "Slow the fight down: the 0.25x button at the top right, or Tune.",
        // ---- town page (pages/town) ----
        "town.title": "Karaya",
        "town.subtitle": "The town above the Abyss",
        "town.nameLine": "{name} · {race} {gender}",
        "town.level": "Level {n}",
        "town.xp": "EXP {xp} / {next}",
        "town.xpMax": "EXP: max level",
        "town.body": "HP {hp} · Stamina {stamina} · Damage taken {taken}",
        "town.purse": "Gold {gold} · Ore {ore} · Potions {potions}",
        "town.deepest": "Deepest floor cleared: {floor}",
        "town.deepestNone": "The Abyss waits: no floor cleared yet",
        "town.statPoints": "{n} stat points",
        "town.statPoints.one": "{n} stat point",
        "town.perkPoints": "{n} perk points",
        "town.perkPoints.one": "{n} perk point",
        "town.pointsOne": "{points} to spend",
        "town.pointsBoth": "{stat} and {perk} to spend",
        "town.gate": "Abyss gate",
        "town.inventory": "Inventory ({worn} worn, bag {bag}/{size})",
        "town.blacksmith": "Blacksmith",
        "town.merchant": "Merchant",
        "town.character": "Character",
        "town.characterPoints": "Character (points to spend)",
        "town.practice": "Practice",
        "town.home": "Home",
        // ---- Abyss gate page (pages/gate) ----
        "gate.title": "The Abyss gate",
        "gate.startAt": "Start at floor {floor}",
        "gate.checkpointNote": "Runs start on floor 1 and on the floor after every boss you have beaten.",
        "gate.zone": "{name} · zone effect: {debuff}",
        "gate.floors": "Floors {from} to {to}: 3 to 5 duels a floor, the boss on floor {boss}.",
        "gate.ruleHp": "HP carries over from duel to duel; a won duel gives back {pct}% of your max HP.",
        "gate.ruleBank": "Gold, ore and gear wait in the run until you leave at a checkpoint (floor 1, 11, 21 ...): then you keep everything.",
        "gate.ruleDeath": "Die (or give up) and you keep your EXP but lose {pct}% of the run's gold, ore and gear.",
        "gate.potions": "You carry {n} healing potions.",
        "gate.potions.one": "You carry {n} healing potion.",
        "gate.noPotions": "You carry no healing potions (the merchant sells them).",
        "gate.enter": "Enter at floor {floor}",
        "common.sentenceJoin": " ",
        // ---- run page (pages/run) and the duel fight title ----
        "run.zoneBossName": "Zone boss: {name}",
        "run.header": "Floor {floor} · duel {duel} of {count}",
        "run.headerDone": "The deepest floor is behind you",
        "run.zone": "{name} · {debuff}",
        "run.beat": "You beat {name}: +{xp} EXP, +{gold} gold, +{ore} ore",
        "run.found": "Found: {piece}",
        "run.soldOnSpot": "Your run loot is full: a piece was sold on the spot for {gold} gold",
        "run.hpBack": "+{n} HP back",
        "run.floorCleared": "Floor {floor} cleared!",
        "run.floorClearedFirst": "Floor {floor} cleared (first time)!",
        "run.bossPerk": "Boss beaten for the first time: +{n} perk points",
        "run.bossPerk.one": "Boss beaten for the first time: +{n} perk point",
        "run.levelUp": "Level up! Now level {level}",
        "run.newSkill": "New skill: {name}",
        "run.skillWithCombo": "{name} ({combo})",
        "run.checkpoint": "Checkpoint: leave now and keep everything.",
        "run.start": "You stand at the checkpoint. The first duel waits below.",
        "run.complete": "You have cleared every floor. Leave to bank your loot.",
        "run.hp": "Your HP {hp} / {max}",
        "run.next": "Next: {name} · level {level} · {hp} HP",
        "run.boss": "BOSS · ",
        "run.traits": "Traits: {list}",
        "run.trait": "{name} ({text})",
        "run.fightTitle": "Floor {floor} · duel {duel}/{count} · {name}",
        "run.tagBoss": "Boss",
        "run.tagZoneBoss": "Zone boss",
        "run.loot": "Loot this run: {gold} gold · {ore} ore · {pieces}",
        "run.fight": "Fight: duel {duel} of {count}",
        "run.potion": "Drink a potion (+{heal} HP, {left} left)",
        "run.noPotion": "No potions (buy them in town)",
        "run.leave": "Leave: keep everything",
        "run.giveUp": "Give up (lose half the loot)",
        "run.giveUpSure": "Sure? Give up and lose half",
        // ---- inventory page (pages/inventory) ----
        "inventory.title": "Inventory",
        "inventory.sub": "Bag {bag} / {size} · Gold {gold}",
        "inventory.worn": "Worn (tap one to see it)",
        "inventory.bag": "Bag (tap one to compare and wear it)",
        "inventory.bagEmpty": "The bag is empty. Gear drops in the Abyss; the merchant sells basic pieces.",
        "inventory.slotRow": "{slot}: {piece}",
        "inventory.equip": "Wear it",
        "inventory.unequip": "Take it off",
        "inventory.compareWith": "Instead of: {worn}",
        "inventory.compareEmpty": "Nothing worn there now.",
        "inventory.changesTitle": "Your fight numbers would change:",
        "inventory.offChangesTitle": "Taking it off would change:",
        "inventory.bagFull": "The bag is full: sell something at the merchant first.",
        // ---- blacksmith page (pages/blacksmith) ----
        "blacksmith.title": "Blacksmith",
        "blacksmith.sub": "Gold {gold} · Ore {ore}",
        "blacksmith.intro": "Each upgrade adds 10% to every number on the piece, up to +10. Pay in gold and ore from the Abyss.",
        "blacksmith.empty": "You have no gear yet. Pieces drop in the Abyss; the merchant sells basic ones.",
        "blacksmith.row": "{piece} · {cost}",
        "blacksmith.cost": "{gold} gold, {ore} ore",
        "blacksmith.max": "at the top (+10)",
        "blacksmith.worn": " (worn)",
        "blacksmith.now": "Now",
        "blacksmith.after": "After +{n}",
        "blacksmith.costLine": "Costs {cost}",
        "blacksmith.have": "You have {gold} gold, {ore} ore",
        "blacksmith.bagPieceNote": "This piece is in the bag: wear it to feel the upgrade.",
        "blacksmith.upgrade": "Upgrade to +{n}",
        "blacksmith.topped": "This piece is at +10",
        "blacksmith.shortGold": "Not enough gold",
        "blacksmith.shortOre": "Not enough ore",
        "blacksmith.done": "Done: {name}",
        // ---- merchant page (pages/merchant) ----
        "merchant.title": "Merchant",
        "merchant.sub": "Gold {gold}",
        "merchant.buyTab": "Buy",
        "merchant.sellTab": "Sell",
        "merchant.potion": "Healing potion: +{pct}% HP between duels (you carry {have}/{max})",
        "merchant.gear": "{piece}: {line}",
        "merchant.price": "{gold} gold",
        "merchant.basicNote": "Basic gear of item level {level} (your deepest checkpoint). Wear it in the inventory.",
        "merchant.sellNote": "Only pieces in the bag can be sold; take a piece off first to sell it.",
        "merchant.sellEmpty": "Nothing in the bag to sell.",
        "merchant.sellButton": "Sell {gold}",
        "merchant.sellSure": "Sure? {gold}",
        "merchant.bought": "Bought: {what}",
        "merchant.sold": "Sold {what} for {gold} gold",
        "merchant.potionName": "a healing potion",
        "merchant.bagFull": "The bag is full: sell something first.",
        // ---- character page (pages/charsheet) ----
        "sheet.stat.str": "Slash damage: +{pct} per point",
        "sheet.stat.agi": "Stab damage +{pct}, crit chance +{crit} per point",
        "sheet.stat.vit": "Max HP: +{n} per point",
        "sheet.stat.end": "Stamina: +{n} per point",
        "sheet.stat.int": "Skill damage: +{pct} per point",
        "sheet.statTitle": "{stat} {n}",
        "sheet.perkTitle": "{name} {rank} / {max}",
        "sheet.perkDetail": "Rest after 3 strikes {now} s -> {next} s next rank · {cost}",
        "sheet.perkDetailMax": "Rest after 3 strikes {now} s (max) · {cost}",
        "sheet.max": "Max",
        "sheet.buy": "Buy",
        "sheet.upgrade": "Upgrade",
        "sheet.skillTitle": "{name} {combo}  rank {rank} / {max}",
        "sheet.skillDetail": "{effect} · upgrade: {upgrade}",
        "sheet.skillDetailNotInFights": "{effect} · upgrade: {upgrade} (not in fights yet)",
        "sheet.skillLocked": "{name} {combo}  unlocks at level {level}",
        "sheet.header": "{name} · level {level} · HP {hp} · Stamina {stamina}",
        "sheet.numbers": "Slash {slash} · Stab {stab} · Skills {skill} · Crit {crit} · Damage taken {taken}",
        "sheet.points": "{stat} · {perk}",
        "sheet.tab.stats": "Stats",
        "sheet.tab.perks": "Perks",
        "sheet.tab.skills": "Skills",
        "sheet.tabWithPoints": "{name} ({n})",
        "sheet.heading.stats": "Stats (1 stat point each)",
        "sheet.heading.perks": "Perks (1 perk point per rank)",
        "sheet.heading.skills": "Skills (unlock by level; 1 perk point per rank)",
        // ---- tune panel (pages/tune) ----
        "tune.slider.gameSpeed": "Game speed",
        "tune.slider.monsterWindupScale": "Monster wind-up (tell) time",
        "tune.slider.monsterHoldLv1Ms": "Monster pose hold, level 1 (counter time)",
        "tune.slider.monsterStrikeMs": "Monster strike",
        "tune.slider.monsterGapLv1Ms": "Monster gap between attacks, level 1",
        "tune.slider.playerChainGapMs": "Your gap between strikes of a chain",
        "tune.slider.playerChainPauseMs": "Your rest after 3 strikes",
        "tune.slider.blockStaminaCost": "Block stamina cost per hit",
        "tune.slider.playerDamageScale": "Your damage",
        "tune.slider.monsterDamageScale": "Monster damage",
        "tune.slider.counterPerfectLv1Ms": "Perfect counter window, level 1",
        "tune.slider.counterPerfectDamageMult": "Perfect counter damage",
        "tune.slider.counterStaggerMs": "Monster stun after a perfect counter",
        "tune.slider.staminaRegenScale": "Stamina regen",
        "tune.slider.dodgeWindowMs": "Dodge time",
        "tune.slider.perfectDodgeWindowMs": "Perfect dodge window",
        "tune.slider.dodgeExposedMs": "Monster open after a perfect dodge",
        "tune.slider.dodgeStaminaCost": "Dodge stamina cost",
        "tune.slider.swipeMinDist": "Swipe length for a slash",
        "tune.slider.holdMs": "Hold time for a block",
        "tune.slider.screenShake": "Screen shake",
        "tune.slider.hitPause": "Hit pause",
        "tune.button": "Tune",
        "tune.title": "Tune the fight  (paused)",
        "tune.unit.x": "{v}x",
        "tune.unit.ms": "{v} ms",
        "tune.unit.px": "{v} px",
        "tune.row": "{name}:  {value}   (default {default})",
        "tune.changedLine": "{name}: {from} → {to}",
        "tune.copyHeader": "Karaya tuning changes:",
        "tune.copyNone": "Karaya tuning: all values at default.",
        "tune.noteRestart": "a new fight starts when you close",
        "tune.noteNext": "fight changes apply to the next fight",
        "tune.noteRestartSentence": "A new fight starts when you close.",
        "tune.noteNextSentence": "Fight changes apply to the next fight.",
        "tune.changedHeader": "Changed (name: default → value):",
        "tune.changedHeaderNote": "Changed (name: default → value), {note}:",
        "tune.nothingChanged": "Nothing changed: all values at default.",
        "tune.reset": "Reset all",
        "tune.copy": "Copy",
        "tune.copied": "Copied",
        "tune.cantCopy": "Can't copy here",
        "tune.soundRow": "{sound}   (tap here: {action})",
        "tune.turnOn": "on",
        "tune.turnOff": "off",
        "tune.rulesHeading": "Practice only",
        "tune.rulesNote": "Practice and the tutorial use these; Abyss fights keep the normal rules.",
        "tune.rulesLocked": "Greyed: this fight gives rewards, so it keeps the normal rules.",
        "tune.more": "... and {n} more (Copy copies all)",
        // ---- fight page: event lines (pages/fight/fight-page.ts): a player reads them in a split second, keep them short ----
        "fight.ev.guarded": "Guarded",
        "fight.ev.critical": "Critical!",
        "fight.ev.skill": "{name}!",
        "fight.ev.perfectCounter": "PERFECT counter!",
        "fight.ev.countered": "Countered!",
        "fight.ev.counterFeint": "Fake! It switched sides",
        "fight.ev.counterLate": "Too late to counter",
        "fight.ev.counterWrong": "Wrong line",
        "fight.ev.wall": "Wall",
        "fight.ev.blocked": "Blocked  (-{n} stamina)",
        "fight.ev.immune": "Immune",
        "fight.ev.bleeding": "Bleeding",
        "fight.ev.guardStripped": "Guard stripped",
        "fight.ev.ironWall": "Iron Wall",
        "fight.ev.wallDown": "Wall down",
        "fight.ev.guardBack": "Guard back",
        "fight.ev.perfectDodge": "Perfect dodge!",
        "fight.ev.dodged": "Dodged",
        "fight.ev.hitWrongWay": "Wrong way: dodge away from it  -{n}",
        "fight.ev.hitNoDodge": "No dodge: block that  -{n}",
        "fight.ev.hitUnblockable": "Can't block that  -{n}",
        "fight.ev.hitCounterOnly": "Only a counter stops that  -{n}",
        "fight.ev.hit": "Hit  -{n}",
        "fight.ev.noStamina": "No stamina",
        "fight.ev.stunnedSelf": "Stunned...",
        "fight.ev.tooFast": "Too fast",
        "fight.ev.resting": "Rest: three strikes done",
        "fight.ev.dodging": "Dodging...",
        "fight.ev.dodgeNotReady": "Dodge not ready",
        "fight.ev.blockDropped": "Block dropped: no stamina",
        "fight.ev.guardBroken": "Guard broken!  -{n}",
        "fight.ev.standBack": "Guard back",
        "fight.ev.riposte": "Riposte!",
        "fight.ev.purple": "Purple: can't be blocked: counter or dodge!",
        "fight.ev.white": "White: only a counter stops it",
        "fight.ev.feint": "Feint!",
        "fight.ev.reads": "It reads you: guard moved",
        "fight.ev.stage": "{name}!",
        "fight.ev.staggered": "Staggered! Strike now",
        "fight.ev.open": "Open! Strike now",
        "fight.ev.stunned": "Stunned!",
        "fight.ev.victory": "Victory!",
        "fight.ev.defeated": "Defeated",
        // ---- fight page: tags on the lines (pages/fight/lines-model.ts) and the screen ----
        "fight.tag.counter": "COUNTER {arrow}",
        "fight.tag.perfect": "PERFECT {arrow}",
        "fight.tag.dodge": "DODGE",
        "fight.tag.riposte": "RIPOSTE",
        "fight.tag.dodgeLeft": "← dodge",
        "fight.tag.dodgeRight": "dodge →",
        "fight.tag.dodgeBoth": "← dodge →",
        "fight.tag.noDodge": "no dodge",
        "fight.dodgeButton": "dodge",
        "fight.state.open": "OPEN",
        "fight.state.staggered": "STAGGERED",
        "fight.state.roar": "{name}!",
        "fight.status.guardBroken": "GUARD BROKEN",
        "fight.status.dodging": "Dodging {arrow}",
        "fight.status.blocking": "Blocking {arrow}",
        "fight.hp": "HP {hp} / {max}",
        "fight.stamina": "Stamina {n}",
        "fight.nameWithStage": "{name} · {stage}",
        "fight.skillListItem": "{name} {combo}",
        "fight.noSkills": "No skills yet (first one at level {level})",
        "fight.hint": "Swipe = slash   ·   Tap the monster = stab\nRed line: swipe along it = COUNTER (gold = PERFECT)\nHold a side = block · Dodge: corner buttons, away from the hit\nPurple = no block · White = only a counter · no dodge = block",
        "fight.youWin": "You win",
        "fight.youDied": "You died",
        "fight.resultInfo": "{name} (floor {floor}): {desc}",
        "fight.again": "Fight again",
        "fight.pickTitle": "or pick a monster (floor 1 to 10):",
        "fight.pickButton": "{floor}. {name}",
        // ---- pause menu (pages/fight/pause-menu.ts; items from flow.ts and the tutorial) ----
        "fight.pause.button": "Pause",
        "fight.pause.title": "Paused",
        "fight.pause.resume": "Resume",
        "fight.pause.giveUp": "Give up",
        "fight.pause.giveUpNote": "Giving up ends the run:\nyou keep your EXP but lose\nhalf of the run's loot.",
        "fight.pause.skipTutorial": "Skip the tutorial",
        // ---- tutorial (core/data/tutorial.ts lessons by goal, pages/tutorial): read in a split second, keep short ----
        "tutorial.lesson.openSlash": "Yellow lines are open sides, blue ones guarded.\nSwipe along the yellow line to slash it.",
        "tutorial.lesson.stab": "Tap the middle of the dummy to stab.",
        "tutorial.lesson.guardedSlash": "Now slash the blue line at the top:\na guarded side bounces off.",
        "tutorial.lesson.block": "A red line shows where it will strike.\nHold your finger on that side to block.",
        "tutorial.lesson.counter": "Better: COUNTER. While the red line lights up,\nswipe along it, toward its arrow: no damage.",
        "tutorial.lesson.counterPerfect": "PERFECT counter: wait until the line turns\nGOLD, then swipe along it. It stuns the dummy.",
        "tutorial.lesson.counterFeint": "A fake: the red line jumps to the other side.\nWait for the jump, then counter the new line.",
        "tutorial.lesson.dodge": "Purple cannot be blocked: dodge it. From the\nright = dodge LEFT: the ← corner button.",
        "tutorial.lesson.dodgeWrong": "Now dodge the wrong way once (→, into it)\nto see what happens. It only taps you.",
        "tutorial.lesson.perfectDodge": "From the left = dodge → just as it strikes\n(tag turns gold): perfect. Then slash at once.",
        "tutorial.lesson.counterWhite": "White cannot be blocked or dodged:\ncounter it. Swipe along the white line.",
        "tutorial.lesson.defendRealSpeed": "Now at the real speed: counter the red\nline (or block, or dodge).",
        "tutorial.lesson.skill": "Swipe in one go: {combo} = {skill}.\nThree strikes, then a short rest.",
        "tutorial.note.openSlash.1": "Good: a clean hit on an open side.",
        "tutorial.note.openSlash.2": "Blue is guarded: it bounced. Slash the yellow line.",
        "tutorial.note.stab.1": "Good stab.",
        "tutorial.note.stab.2": "That was a slash. Tap the middle without moving your finger.",
        "tutorial.note.guardedSlash.1": "See? Almost no damage on a guarded side.",
        "tutorial.note.guardedSlash.2": "That side was open. Slash the blue line at the top.",
        "tutorial.note.block.1": "You even countered it!",
        "tutorial.note.block.2": "Blocked.",
        "tutorial.note.block.3": "It hit you. Hold on the red side before it strikes.",
        "tutorial.note.counter.1": "Countered, even perfectly!",
        "tutorial.note.counter.2": "Countered: no damage to you, a hit on it.",
        "tutorial.note.counter.3": "Too late: it was already striking. Swipe while the line lights up.",
        "tutorial.note.counter.4": "Wrong line. Swipe along the RED line, toward its arrow.",
        "tutorial.note.counter.5": "That was a block. This time swipe along the red line.",
        "tutorial.note.counter.6": "Swipe along the red line before it strikes.",
        "tutorial.note.counterPerfect.1": "PERFECT! It is stunned: hit it now.",
        "tutorial.note.counterPerfect.2": "A counter, but early. Wait until the line turns gold.",
        "tutorial.note.counterPerfect.3": "Too late: it was striking. Swipe as soon as it turns gold.",
        "tutorial.note.counterPerfect.4": "Swipe along the line that turns gold.",
        "tutorial.note.counterPerfect.5": "Wait for the gold, then swipe along the line.",
        "tutorial.note.counterFeint.1": "You saw through the fake.",
        "tutorial.note.counterFeint.2": "That was the fake side: it jumped. Wait for the jump.",
        "tutorial.note.counterFeint.3": "Too late: swipe while the new line lights up.",
        "tutorial.note.counterFeint.4": "Swipe along the line it jumped to.",
        "tutorial.note.counterFeint.5": "Wait for the line to jump, then swipe along the new one.",
        "tutorial.note.dodge.1": "Dodged: away from the strike.",
        "tutorial.note.dodge.2": "Wrong way: that steps into it. Dodge left, away from it.",
        "tutorial.note.dodge.3": "Purple goes through a block. Press the ← corner button.",
        "tutorial.note.dodge.4": "Press the ← corner button (or flick left at an edge) before it strikes.",
        "tutorial.note.dodgeWrong.1": "See? The wrong way runs into it.",
        "tutorial.note.dodgeWrong.2": "That was the right way. Try → this once.",
        "tutorial.note.dodgeWrong.3": "Press the → corner button before it strikes.",
        "tutorial.note.perfectDodge.1": "Perfect! Now slash it!",
        "tutorial.note.perfectDodge.2": "Dodged, but early. Wait until it strikes (gold).",
        "tutorial.note.perfectDodge.3": "Perfect dodge, then a hit.",
        "tutorial.note.perfectDodge.4": "Perfect, but slash sooner while it is open.",
        "tutorial.note.perfectDodge.5": "From the left = dodge RIGHT (→).",
        "tutorial.note.perfectDodge.6": "Too late. Press → just as it strikes.",
        "tutorial.note.counterWhite.1": "Countered the white strike.",
        "tutorial.note.counterWhite.2": "A block breaks against white. Swipe along the white line.",
        "tutorial.note.counterWhite.3": "Wrong line or too late. Swipe along the white line while it glows.",
        "tutorial.note.counterWhite.4": "White goes through a dodge too. Swipe along the white line.",
        "tutorial.note.defendRealSpeed.1": "A counter at the real speed. Well done.",
        "tutorial.note.defendRealSpeed.2": "That is the real speed. Well done.",
        "tutorial.note.defendRealSpeed.3": "Watch for the red line and swipe along it (or hold that side).",
        "tutorial.note.skill.1": "That is a skill!",
        "tutorial.note.skill.2": "Too fast: a short moment between swipes.",
        "tutorial.note.skill.rest": "Three strikes, then a short rest: wait for the sword to rise.",
        "tutorial.note.skill.slow": "Too slow: swipe the three in one go.",
        "tutorial.title": "Training · How to fight",
        "tutorial.skip": "Skip",
        "tutorial.progress": "Lesson {n} of {of}",
        "tutorial.progressDone": "Done",
        "tutorial.more": "{n} more",
        "tutorial.done.title": "Training done",
        "tutorial.done.town.text": "Well done! That is all you need for floor 1.\nThe Abyss gate is in the town.\nHow to play on the home page shows this again.",
        "tutorial.done.town.button": "To the town",
        "tutorial.done.home.text": "Well done! That is every move there is.\nHow to play shows this again any time.",
        "tutorial.done.home.button": "Back to the title"
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/text-zh.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "727f9TumhNCgaHVAo/Wc1RE", "text-zh", undefined);
      // Every player-facing text of Karaya in Chinese (简体中文), by the same keys as text-en.ts; the terms follow
      // games/karaya/docs/glossary-zh.md. A key missing here falls back to English (tests/i18n.test.ts fails on one).
      // Placeholders `{name}` must be the same as in English. Not yet read by a native speaker (2026-12-09).
      var TEXT_ZH = exports('TEXT_ZH', {
        // ---- monsters: monster.<id>.name / .desc / .attack.<attackId> / .stage.<index> (core/names.ts) ----
        "monster.tiered": "{name} {tier}",
        "monster.mossRat.name": "苔鼠",
        "monster.mossRat.desc": "只从上下左右四个正方向咬，一次咬一口。\n它护住一边，并绕着自己顺时针转：打它刚离开的那一边。",
        "monster.mossRat.attack.bite": "咬击",
        "monster.caveBat.name": "洞穴蝙蝠",
        "monster.caveBat.desc": "从四个斜角俯冲，常常连冲两次：第二次总从对角来。\n节奏忽快忽慢。它护上半或下半，从不护中间：刺它。",
        "monster.caveBat.attack.swoop": "俯冲",
        "monster.caveBat.attack.crossA": "双重俯冲",
        "monster.caveBat.attack.crossA2": "双重俯冲（回）",
        "monster.caveBat.attack.crossB": "双重俯冲",
        "monster.caveBat.attack.crossB2": "双重俯冲（回）",
        "monster.caveGoblin.name": "洞穴哥布林",
        "monster.caveGoblin.desc": "从两侧砍，爱用假动作：姿势从左跳到右（或反过来）时，刀从新的那边来。\n打到它的盾，它会马上用盾回击。打它没有盾的地方。",
        "monster.caveGoblin.attack.cut": "斩击",
        "monster.caveGoblin.attack.trickCut": "诈斩",
        "monster.caveGoblin.attack.shieldBash": "盾击",
        "monster.sporeToad.name": "孢子蟾蜍",
        "monster.sporeToad.desc": "肚皮重压很重：普通格挡很费体力，最好反击或闪避。\n它往低处喷孢子（紫色）：挡不住，反击或闪避。\n肚子（中间）一直护着：砍它两侧。",
        "monster.sporeToad.attack.slam": "肚皮重压",
        "monster.sporeToad.attack.spit": "孢子喷吐",
        "monster.tunnelSpider.name": "隧道蜘蛛",
        "monster.tunnelSpider.desc": "从任意方向快速连咬两口，接着一腿扫向下盘：这一扫闪不开，要格挡。\n从上方吐网（紫色）：反击或闪避。\n它要么护四个正方向，要么护四个斜角，每次互换：打另一种。",
        "monster.tunnelSpider.attack.bite": "咬击",
        "monster.tunnelSpider.attack.triple1": "三连咬",
        "monster.tunnelSpider.attack.triple2": "三连咬",
        "monster.tunnelSpider.attack.triple3": "扫腿",
        "monster.tunnelSpider.attack.web": "吐网",
        "monster.stoneGolem.name": "石魔像",
        "monster.stoneGolem.desc": "从上方出拳，又慢又重；格挡要花双倍体力。侧面的臂扫闪不开：格挡或反击。防守很宽：三边加中间。\n它举起双臂（紫色，蓄力很久）时防守全开：先打它，再反击或闪开砸地，砸地挡不住。\n石头不会流血。",
        "monster.stoneGolem.attack.punch": "重拳",
        "monster.stoneGolem.attack.armSweep": "臂扫",
        "monster.stoneGolem.attack.slam": "砸地",
        "monster.hollowKnight.name": "空洞骑士",
        "monster.hollowKnight.desc": "训练有素的剑士：防守挡住身体的四分之一，顺时针转；防守对面那一边总是空的。\n同一边连打两次它就护上；打到它的防守，它会马上用剑柄回击。\n任意方向都会砍，偶尔假动作，还会左右连砍两刀。",
        "monster.hollowKnight.attack.cut": "斩击",
        "monster.hollowKnight.attack.twinCut": "双斩",
        "monster.hollowKnight.attack.twinCut2": "双斩",
        "monster.hollowKnight.attack.pommel": "柄击",
        "monster.deepSerpent.name": "深渊海蛇",
        "monster.deepSerpent.desc": "从下方低扑，常用假动作。\n侧面的缠绕（白色）只能反击：格挡会被压垮，闪避也躲不开。它蓄力缠绕时，顺着那条线划。\n头部（上方）一直护着；下半身总是空的。",
        "monster.deepSerpent.attack.lunge": "扑咬",
        "monster.deepSerpent.attack.coil": "缠绕",
        "monster.abyssWraith.name": "深渊幽魂",
        "monster.abyssWraith.desc": "它的爪击大多是假动作：等第二个姿势。虚空之握（紫色）挡不住：闪避。\n它只留两边不护，几乎每口气都换防守；你连打两次的那边它会护上。\n被反击的幽魂硬直几乎翻倍：反击是打败它的关键。它没有血，不会流血。",
        "monster.abyssWraith.attack.claw": "爪击",
        "monster.abyssWraith.attack.grasp": "虚空之握",
        "monster.mossgateWarden.name": "苔门守卫",
        "monster.mossgateWarden.desc": "前十层的首领。第一阶段：从两侧大戟横扫（有的是假动作；横扫闪不开：格挡或反击），从上方直刺，只能反击（白色）；打到它顺时针转的防守，它会用戟柄回击。\n生命剩一半时暴怒：更快，三连击，从下方震地（紫色：闪避），防守跳着换，还会护住你反复打的地方。\n留体力给第二阶段，并反击直刺：守卫会露出很长的破绽。",
        "monster.mossgateWarden.stage.0": "守卫",
        "monster.mossgateWarden.attack.sweep": "大戟横扫",
        "monster.mossgateWarden.attack.thrust": "直刺",
        "monster.mossgateWarden.attack.pommel": "柄击",
        "monster.mossgateWarden.stage.1": "暴怒",
        "monster.mossgateWarden.attack.fury1": "狂击",
        "monster.mossgateWarden.attack.fury2": "狂击",
        "monster.mossgateWarden.attack.fury3": "狂击",
        "monster.mossgateWarden.attack.quake": "震地",
        "monster.trainingDummy.name": "训练假人",
        "monster.trainingDummy.desc": "插在木桩上的稻草假人。只在课程需要时出手，而且打得很轻。",
        "monster.trainingDummy.attack.swing": "挥击",
        "monster.trainingDummy.attack.purple": "紫击",
        "monster.trainingDummy.attack.sweep": "横扫",
        "monster.trainingDummy.attack.white": "重刺",
        "monster.trainingDummy.attack.feint": "虚晃",
        // ---- races, genders, stats (data/character.ts ids) ----
        "race.human.name": "人类",
        "race.human.perk": "经验和金币 +10%（所有来源）",
        "race.human.weakness": "没有特别的抗性",
        "race.human.style": "全能型，最适合新手",
        "race.orc.name": "兽人",
        "race.orc.perk": "生命上限 +15%；“狂暴”：生命低于 30% 时伤害提高",
        "race.orc.weakness": "体力恢复 -10%",
        "race.orc.style": "重击手，耐打",
        "race.elf.name": "精灵",
        "race.elf.perk": "闪避时间 +10%；魔法恢复更快",
        "race.elf.weakness": "生命上限 -10%",
        "race.elf.style": "迅捷、精准、擅长魔法",
        "race.lizardfolk.name": "蜥蜴人",
        "race.lizardfolk.perk": "免疫中毒；战斗中缓慢回血",
        "race.lizardfolk.weakness": "在寒冷楼层受到更多伤害",
        "race.lizardfolk.style": "生存型，适合长途下潜",
        "race.dwarf.name": "矮人",
        "race.dwarf.perk": "护甲 +15%；宝物和材料掉落 +20%",
        "race.dwarf.weakness": "闪避较慢",
        "race.dwarf.style": "防守型，寻宝者",
        "gender.male": "男",
        "gender.female": "女",
        "stat.str": "力量",
        "stat.agi": "敏捷",
        "stat.vit": "体质",
        "stat.end": "耐力",
        "stat.int": "智力",
        // ---- skills and perks (data/skills.ts, data/combat.ts PERKS ids; the outline's words) ----
        "skill.crossCut.name": "十字斩",
        "skill.crossCut.effect": "重斩，无视 1 个防守方向",
        "skill.crossCut.upgrade": "每级伤害 +15%",
        "skill.piercingThrust.name": "穿刺",
        "skill.piercingThrust.effect": "3 次快速刺击，暴击率高",
        "skill.piercingThrust.upgrade": "每级暴击率 +5%",
        "skill.risingMoon.name": "升月",
        "skill.risingMoon.effect": "上挑一击，眩晕 1 秒",
        "skill.risingMoon.upgrade": "每级眩晕 +0.3 秒",
        "skill.shieldBreaker.name": "盾破",
        "skill.shieldBreaker.effect": "去掉 2 个防守方向，持续 3 秒",
        "skill.shieldBreaker.upgrade": "每级 +1 秒",
        "skill.whirlwind.name": "旋风斩",
        "skill.whirlwind.effect": "同时击中全部 8 个方向",
        "skill.whirlwind.upgrade": "每级伤害 +10%",
        "skill.bleedingEdge.name": "流血之刃",
        "skill.bleedingEdge.effect": "5 秒内持续流血",
        "skill.bleedingEdge.upgrade": "每级流血伤害提高",
        "skill.ironWall.name": "铁壁",
        "skill.ironWall.effect": "3 秒内全方向完美格挡",
        "skill.ironWall.upgrade": "每级 +0.5 秒",
        "skill.arcaneBlade.name": "奥术之刃",
        "skill.arcaneBlade.effect": "魔法伤害（随智力提高）",
        "skill.arcaneBlade.upgrade": "智力加成提高",
        "skill.executioner.name": "处决者",
        "skill.executioner.effect": "对生命低于 25% 的敌人造成巨额伤害",
        "skill.executioner.upgrade": "斩杀线提高",
        "skill.abyssBreaker.name": "深渊破",
        "skill.abyssBreaker.effect": "终极技：高额伤害，每场 1 次",
        "skill.abyssBreaker.upgrade": "伤害提高",
        "perk.quickHands.name": "快手",
        // ---- zones and traits (data/floors.ts ZONES ids, data/run.ts TRAITS ids) ----
        "zone.1.name": "苔藓入口",
        "zone.1.debuff": "无（新手区）",
        "zone.2.name": "菌菇洞窟",
        "zone.2.debuff": "孢子雾：体力恢复 -10%",
        "zone.3.name": "沉水大厅",
        "zone.3.debuff": "潮湿：闪避变慢",
        "zone.4.name": "霜冻深处",
        "zone.4.debuff": "寒冷：体力消耗 +15%",
        "zone.5.name": "烈焰熔炉",
        "zone.5.debuff": "炎热：持续少量掉血",
        "zone.6.name": "毒沼",
        "zone.6.debuff": "每次被击中都会中毒",
        "zone.7.name": "暗影迷宫",
        "zone.7.debuff": "黑暗：蓄力提示更短",
        "zone.8.name": "水晶尖塔",
        "zone.8.debuff": "反弹魔法伤害",
        "zone.9.name": "白骨王国",
        "zone.9.debuff": "敌人会以 20% 生命复活一次",
        "zone.10.name": "深渊之心",
        "zone.10.debuff": "以上效果混合出现",
        "trait.armored.name": "坚甲",
        "trait.armored.text": "生命 +25%",
        "trait.fast.name": "迅捷",
        "trait.fast.text": "出手更快（相当于高 10 级）",
        "trait.brutal.name": "凶暴",
        "trait.brutal.text": "伤害 +20%",
        // ---- gear (data/gear.ts ids) ----
        "gear.rarity.common": "普通",
        "gear.rarity.rare": "稀有",
        "gear.rarity.epic": "史诗",
        "gear.rarity.legendary": "传说",
        "gear.rarity.abyssal": "深渊",
        "gear.slot.weapon": "武器",
        "gear.slot.armor": "盔甲",
        "gear.slot.helmet": "头盔",
        "gear.slot.gloves": "手套",
        "gear.slot.boots": "靴子",
        "gear.slot.ring": "戒指",
        "gear.item.weapon": "长剑",
        "gear.item.armor": "锁甲",
        "gear.item.helmet": "头盔",
        "gear.item.gloves": "手套",
        "gear.item.boots": "战靴",
        "gear.item.ring": "戒指",
        "gear.material.0": "锈蚀",
        "gear.material.1": "菌丝",
        "gear.material.2": "沉水",
        "gear.material.3": "霜冻",
        "gear.material.4": "锻火",
        "gear.material.5": "沼泽",
        "gear.material.6": "暗影",
        "gear.material.7": "水晶",
        "gear.material.8": "白骨",
        "gear.material.9": "心石",
        "gear.itemName": "{material}{item}",
        "gear.upgraded": "{name} +{n}",
        "gear.stat.hp": "生命上限",
        "gear.stat.stamina": "体力上限",
        "gear.stat.slash": "挥砍伤害",
        "gear.stat.stab": "刺击伤害",
        "gear.stat.skill": "技能伤害",
        "gear.stat.crit": "暴击率",
        "gear.stat.armor": "护甲",
        "gear.stat.regen": "体力恢复",
        "gear.stat.dodge": "闪避时间",
        "gear.statPct": "{stat} {value}%",
        "gear.statFlat": "{stat} {value}",
        // ---- shared words ----
        "common.close": "关闭",
        "common.back": "返回",
        "common.backToTown": "回到城镇",
        "common.page": "第 {n}/{of} 页",
        "common.saveFailed": "无法在这台设备上存档。",
        "common.morePieces": "……还有 {n} 件",
        // ---- gear lines (pages/common/gear-text.ts, core/gear.ts) ----
        "gear.empty": "（空）",
        "gear.itemLevel": "物品等级 {level}",
        "gear.rarityLine": "{rarity} · 物品等级 {level}",
        "gear.short": "{rarity}·{name}",
        "gear.number.maxHp": "生命上限",
        "gear.number.maxStamina": "体力上限",
        "gear.number.slash": "挥砍伤害",
        "gear.number.stab": "刺击伤害",
        "gear.number.skill": "技能伤害",
        "gear.number.crit": "暴击率加成",
        "gear.number.armor": "受到伤害",
        "gear.number.regen": "体力恢复",
        "gear.number.dodge": "闪避时间",
        "gear.change": "{label} {before} → {after}（{diff}）",
        "gear.noChange": "战斗数值没有变化。",
        "gear.wornNow": "正在穿戴",
        "gear.inBag": "在背包里",
        // ---- What's new (pages/common/whats-new*.ts; the entries themselves are in core/data/changes.ts) ----
        "whatsnew.stamp": "Karaya 第 {n} 版 · {date} PT",
        "whatsnew.stampNone": "Karaya",
        "whatsnew.entryHeader": "第 {n} 版 · {date}",
        "whatsnew.button": "更新内容",
        "whatsnew.title": "更新内容（已暂停）",
        "whatsnew.pageOf": "最新在前 · 第 {n}/{of} 页",
        "whatsnew.newestFirst": "最新在前",
        "whatsnew.newer": "较新",
        "whatsnew.older": "较早",
        // ---- phone held sideways (pages/common/upright-cover.ts) ----
        "upright.text": "请把手机\n竖过来",
        // ---- sound switch (platform/audio-settings.ts) ----
        "sound.off": "声音：关",
        "sound.on": "声音：开 · {pct}%",
        // ---- home page (pages/home) ----
        "home.subtitle": "深渊之层",
        "home.saveLine": "{name} · {race} · {level} 级 · 最深第 {floor} 层",
        "home.replaceQuestion": "开始新游戏？\n新角色创建后，你的角色 {name}（{level} 级）\n会被替换。",
        "home.confirmNew": "是，开始新游戏",
        "home.keepIt": "不，保留",
        "home.wait": "不，等一下",
        "home.continue": "继续游戏",
        "home.new": "新游戏",
        "home.howToPlay": "怎么玩",
        "home.unreadable.newer": "这台设备上有新版本游戏的存档，\n这个版本打不开它。",
        "home.unreadable.damaged": "这台设备上的存档已损坏，\n无法打开。",
        "home.unreadable.question": "开始新游戏？\n打不开的存档会先另外保存\n（留在这台设备上），再被替换。",
        "home.loadedBackupNewer": "你的存档来自新版本游戏：已读取它之前的那份。",
        "home.loadedBackupDamaged": "你最近的存档已损坏：已读取它之前的那份。",
        // ---- character creation (pages/create) ----
        "create.title": "创建你的角色",
        "create.name": "名字",
        "create.placeholder": "你的名字",
        "create.defaultName": "冒险者",
        "create.cardTitle": "{name} · {style}",
        "create.perk": "优势：{perk}",
        "create.weakness": "弱点：{weakness}",
        "create.part.face": "脸型",
        "create.part.hair": "发型",
        "create.part.skin": "肤色/鳞色",
        "create.part.outfit": "服装",
        "create.enter": "进入深渊",
        "create.badName": "名字：1 到 {max} 个字，至少有一个看得见的字",
        "create.cannot": "无法创建这个角色（{reason}）",
        "common.listJoin": "、",
        // ---- result page (pages/result) ----
        "result.titleLeft": "回到 Karaya",
        "result.titleDied": "你倒下了",
        "result.titleGaveUp": "你放弃了",
        "result.reached": "从第 {start} 层到第 {floor} 层：通过 {cleared}，赢下 {duels}。",
        "result.floorsCleared": "{n} 层",
        "result.duelsWon": "{n} 场",
        "result.pieces": "{n} 件装备",
        "result.expKept": "赢得的经验全部保留。",
        "result.banked": "已存入：{gold} 金币，{ore} 矿石，{pieces}。",
        "result.lost": "丢失（这次下潜战利品的一半）：{gold} 金币，{ore} 矿石，{pieces}。",
        "result.lostPieces": "丢失的装备：{names}",
        "result.newPieces": "新放进背包：{names}",
        "result.soldForSpace": "背包满了：{pieces}已卖出，得到 {gold} 金币。",
        "result.town": "城镇",
        "result.again": "深渊之门（第 {floor} 层）",
        "result.saveFailed": "无法在这台设备上存档。上次存档之后的进度可能会丢失。",
        "result.stuck": "卡关了？",
        "result.tipJoin": "",
        "result.tipEarlier": "在深渊之门从第 {floor} 层开始，刷经验和战利品，变强再回来。",
        "result.tipPoints": "你还有 {n} 点没加：去角色页加上。",
        "result.tipGear": "去铁匠那里强化装备，从商人那里带上药水。",
        "result.tipSlow": "把战斗放慢：右上角的 0.25x 按钮，或者调节面板。",
        // ---- town page (pages/town) ----
        "town.title": "Karaya",
        "town.subtitle": "深渊之上的城镇",
        "town.nameLine": "{name} · {race} · {gender}",
        "town.level": "{n} 级",
        "town.xp": "经验 {xp}/{next}",
        "town.xpMax": "经验：已满级",
        "town.body": "生命 {hp} · 体力 {stamina} · 受到伤害 {taken}",
        "town.purse": "金币 {gold} · 矿石 {ore} · 药水 {potions}",
        "town.deepest": "最深通过：第 {floor} 层",
        "town.deepestNone": "深渊在等你：还没有通过任何一层",
        "town.statPoints": "{n} 属性点",
        "town.perkPoints": "{n} 天赋点",
        "town.pointsOne": "有 {points}可以加",
        "town.pointsBoth": "有 {stat}和 {perk}可以加",
        "town.gate": "深渊之门",
        "town.inventory": "背包（已穿 {worn} 件 · {bag}/{size}）",
        "town.blacksmith": "铁匠",
        "town.merchant": "商人",
        "town.character": "角色",
        "town.characterPoints": "角色（有点数可加）",
        "town.practice": "练习",
        "town.home": "首页",
        // ---- Abyss gate page (pages/gate) ----
        "gate.title": "深渊之门",
        "gate.startAt": "从第 {floor} 层出发",
        "gate.checkpointNote": "下潜从第 1 层开始，也可以从你打败过的每个首领的下一层开始。",
        "gate.zone": "{name} · 区域效果：{debuff}",
        "gate.floors": "第 {from} 到 {to} 层：每层 3 到 5 场，首领在第 {boss} 层。",
        "gate.ruleHp": "生命会带到下一场；每赢一场回复 {pct}% 生命上限。",
        "gate.ruleBank": "金币、矿石和装备先留在这次下潜里，直到你在存档点（第 1、11、21……层）离开：那时全部保留。",
        "gate.ruleDeath": "死了（或放弃）会保留经验，但丢掉这次下潜 {pct}% 的金币、矿石和装备。",
        "gate.potions": "你带着 {n} 瓶治疗药水。",
        "gate.noPotions": "你没有治疗药水（商人那里有卖）。",
        "gate.enter": "从第 {floor} 层进入",
        "common.sentenceJoin": "",
        // ---- run page (pages/run) and the duel fight title ----
        "run.zoneBossName": "区域首领：{name}",
        "run.header": "第 {floor} 层 · 第 {duel}/{count} 场",
        "run.headerDone": "最深的一层已经在你身后",
        "run.zone": "{name} · {debuff}",
        "run.beat": "打败了{name}：经验 +{xp}，金币 +{gold}，矿石 +{ore}",
        "run.found": "获得：{piece}",
        "run.soldOnSpot": "这次下潜带不下了：一件装备当场卖了 {gold} 金币",
        "run.hpBack": "回复 {n} 生命",
        "run.floorCleared": "通过第 {floor} 层！",
        "run.floorClearedFirst": "通过第 {floor} 层（首次）！",
        "run.bossPerk": "首次打败首领：天赋点 +{n}",
        "run.levelUp": "升级了！现在 {level} 级",
        "run.newSkill": "新技能：{name}",
        "run.skillWithCombo": "{name}（{combo}）",
        "run.checkpoint": "存档点：现在离开，全部保留。",
        "run.start": "你站在存档点。第一场战斗就在下面。",
        "run.complete": "你通过了所有楼层。离开就能存下战利品。",
        "run.hp": "你的生命 {hp}/{max}",
        "run.next": "下一场：{name} · {level} 级 · 生命 {hp}",
        "run.boss": "首领 · ",
        "run.traits": "特性：{list}",
        "run.trait": "{name}（{text}）",
        "run.fightTitle": "{floor}层 {duel}/{count} · {name}",
        "run.tagBoss": "首领",
        "run.tagZoneBoss": "区域首领",
        "run.loot": "本次战利品：{gold} 金币 · {ore} 矿石 · {pieces}",
        "run.fight": "战斗：第 {duel}/{count} 场",
        "run.potion": "喝药水（生命 +{heal}，剩 {left} 瓶）",
        "run.noPotion": "没有药水（去城镇买）",
        "run.leave": "离开：全部保留",
        "run.giveUp": "放弃（丢一半战利品）",
        "run.giveUpSure": "确定？放弃会丢一半",
        // ---- inventory page (pages/inventory) ----
        "inventory.title": "背包",
        "inventory.sub": "背包 {bag}/{size} · 金币 {gold}",
        "inventory.worn": "已穿戴（点一件查看）",
        "inventory.bag": "背包（点一件比较并穿上）",
        "inventory.bagEmpty": "背包是空的。装备会在深渊里掉落；商人卖基础装备。",
        "inventory.slotRow": "{slot}：{piece}",
        "inventory.equip": "穿上",
        "inventory.unequip": "脱下",
        "inventory.compareWith": "替换：{worn}",
        "inventory.compareEmpty": "这个部位现在没穿东西。",
        "inventory.changesTitle": "你的战斗数值会变成：",
        "inventory.offChangesTitle": "脱下后会变成：",
        "inventory.bagFull": "背包满了：先去商人那里卖掉一些。",
        // ---- blacksmith page (pages/blacksmith) ----
        "blacksmith.title": "铁匠",
        "blacksmith.sub": "金币 {gold} · 矿石 {ore}",
        "blacksmith.intro": "每强化一次，装备上的所有数值 +10%，最高 +10。用金币和深渊里的矿石付钱。",
        "blacksmith.empty": "你还没有装备。装备会在深渊里掉落；商人卖基础装备。",
        "blacksmith.row": "{piece} · {cost}",
        "blacksmith.cost": "{gold} 金币，{ore} 矿石",
        "blacksmith.max": "已满（+10）",
        "blacksmith.worn": "（已穿戴）",
        "blacksmith.now": "现在",
        "blacksmith.after": "强化到 +{n} 后",
        "blacksmith.costLine": "花费 {cost}",
        "blacksmith.have": "你有 {gold} 金币，{ore} 矿石",
        "blacksmith.bagPieceNote": "这件在背包里：穿上才能用到强化效果。",
        "blacksmith.upgrade": "强化到 +{n}",
        "blacksmith.topped": "这件已经 +10 了",
        "blacksmith.shortGold": "金币不够",
        "blacksmith.shortOre": "矿石不够",
        "blacksmith.done": "完成：{name}",
        // ---- merchant page (pages/merchant) ----
        "merchant.title": "商人",
        "merchant.sub": "金币 {gold}",
        "merchant.buyTab": "买",
        "merchant.sellTab": "卖",
        "merchant.potion": "治疗药水：两场之间回复 {pct}% 生命（已带 {have}/{max}）",
        "merchant.gear": "{piece}：{line}",
        "merchant.price": "{gold} 金币",
        "merchant.basicNote": "物品等级 {level} 的基础装备（你最深的存档点）。在背包里穿上。",
        "merchant.sellNote": "只能卖背包里的装备；穿着的要先脱下再卖。",
        "merchant.sellEmpty": "背包里没有能卖的东西。",
        "merchant.sellButton": "卖 {gold}",
        "merchant.sellSure": "确定？{gold}",
        "merchant.bought": "买了：{what}",
        "merchant.sold": "卖掉{what}，得到 {gold} 金币",
        "merchant.potionName": "一瓶治疗药水",
        "merchant.bagFull": "背包满了：先卖掉一些。",
        // ---- character page (pages/charsheet) ----
        "sheet.stat.str": "挥砍伤害：每点 +{pct}",
        "sheet.stat.agi": "刺击伤害 +{pct}，暴击率 +{crit}（每点）",
        "sheet.stat.vit": "生命上限：每点 +{n}",
        "sheet.stat.end": "体力：每点 +{n}",
        "sheet.stat.int": "技能伤害：每点 +{pct}",
        "sheet.statTitle": "{stat} {n}",
        "sheet.perkTitle": "{name} {rank}/{max}",
        "sheet.perkDetail": "三连击后的停顿 {now} 秒 → 下一级 {next} 秒 · {cost}",
        "sheet.perkDetailMax": "三连击后的停顿 {now} 秒（已满） · {cost}",
        "sheet.max": "已满",
        "sheet.buy": "购买",
        "sheet.upgrade": "升级",
        "sheet.skillTitle": "{name} {combo}  {rank}/{max} 级",
        "sheet.skillDetail": "{effect} · 升级：{upgrade}",
        "sheet.skillDetailNotInFights": "{effect} · 升级：{upgrade}（战斗里还不能用）",
        "sheet.skillLocked": "{name} {combo}  {level} 级解锁",
        "sheet.header": "{name} · {level} 级 · 生命 {hp} · 体力 {stamina}",
        "sheet.numbers": "挥砍 {slash} · 刺击 {stab} · 技能 {skill} · 暴击 {crit} · 受到伤害 {taken}",
        "sheet.points": "{stat} · {perk}",
        "sheet.tab.stats": "属性",
        "sheet.tab.perks": "天赋",
        "sheet.tab.skills": "技能",
        "sheet.tabWithPoints": "{name}（{n}）",
        "sheet.heading.stats": "属性（每次 1 属性点）",
        "sheet.heading.perks": "天赋（每级 1 天赋点）",
        "sheet.heading.skills": "技能（按等级解锁；每级 1 天赋点）",
        // ---- tune panel (pages/tune) ----
        "tune.slider.gameSpeed": "游戏速度",
        "tune.slider.monsterWindupScale": "怪物蓄力时间（倍数）",
        "tune.slider.monsterHoldLv1Ms": "怪物蓄力，1 级（反击时间）",
        "tune.slider.monsterStrikeMs": "怪物出手",
        "tune.slider.monsterGapLv1Ms": "怪物出招间隔，1 级",
        "tune.slider.playerChainGapMs": "你连击中每下的间隔",
        "tune.slider.playerChainPauseMs": "你三连击后的停顿",
        "tune.slider.blockStaminaCost": "每次格挡的体力消耗",
        "tune.slider.playerDamageScale": "你的伤害",
        "tune.slider.monsterDamageScale": "怪物伤害",
        "tune.slider.counterPerfectLv1Ms": "完美反击窗口，1 级",
        "tune.slider.counterPerfectDamageMult": "完美反击伤害",
        "tune.slider.counterStaggerMs": "完美反击后怪物眩晕",
        "tune.slider.staminaRegenScale": "体力恢复",
        "tune.slider.dodgeWindowMs": "闪避时间",
        "tune.slider.perfectDodgeWindowMs": "完美闪避窗口",
        "tune.slider.dodgeExposedMs": "完美闪避后怪物破绽",
        "tune.slider.dodgeStaminaCost": "闪避体力消耗",
        "tune.slider.swipeMinDist": "滑多长算挥砍",
        "tune.slider.holdMs": "按多久算格挡",
        "tune.slider.screenShake": "屏幕震动",
        "tune.slider.hitPause": "打击停顿",
        "tune.button": "调节",
        "tune.title": "调节战斗（已暂停）",
        "tune.unit.x": "{v}x",
        "tune.unit.ms": "{v} 毫秒",
        "tune.unit.px": "{v} 像素",
        "tune.row": "{name}：{value}（默认 {default}）",
        "tune.changedLine": "{name}：{from} → {to}",
        "tune.copyHeader": "Karaya 调节改动：",
        "tune.copyNone": "Karaya 调节：全部是默认值。",
        "tune.noteRestart": "关闭后开始新的一场",
        "tune.noteNext": "战斗数值下一场生效",
        "tune.noteRestartSentence": "关闭后开始新的一场。",
        "tune.noteNextSentence": "战斗数值下一场生效。",
        "tune.changedHeader": "改动（名称：默认 → 现在）：",
        "tune.changedHeaderNote": "改动（名称：默认 → 现在），{note}：",
        "tune.nothingChanged": "没有改动：全部是默认值。",
        "tune.reset": "全部还原",
        "tune.copy": "复制",
        "tune.copied": "已复制",
        "tune.cantCopy": "这里无法复制",
        "tune.soundRow": "{sound}（点这里：{action}）",
        "tune.turnOn": "开",
        "tune.turnOff": "关",
        "tune.rulesHeading": "仅练习",
        "tune.rulesNote": "练习和教程用这些数值；深渊战斗保持正常规则。",
        "tune.rulesLocked": "灰色：这场战斗有奖励，所以保持正常规则。",
        "tune.more": "……还有 {n} 条（“复制”会复制全部）",
        // ---- fight page: event lines (pages/fight/fight-page.ts): a player reads them in a split second, keep them short ----
        "fight.ev.guarded": "被挡开",
        "fight.ev.critical": "暴击！",
        "fight.ev.skill": "{name}！",
        "fight.ev.perfectCounter": "完美反击！",
        "fight.ev.countered": "反击！",
        "fight.ev.counterFeint": "假动作！它换边了",
        "fight.ev.counterLate": "反击晚了",
        "fight.ev.counterWrong": "划错线了",
        "fight.ev.wall": "铁壁",
        "fight.ev.blocked": "格挡（体力 -{n}）",
        "fight.ev.immune": "免疫",
        "fight.ev.bleeding": "流血",
        "fight.ev.guardStripped": "防守被破",
        "fight.ev.ironWall": "铁壁",
        "fight.ev.wallDown": "铁壁消失",
        "fight.ev.guardBack": "防守恢复",
        "fight.ev.perfectDodge": "完美闪避！",
        "fight.ev.dodged": "闪开了",
        "fight.ev.hitWrongWay": "闪错方向：要背离攻击  -{n}",
        "fight.ev.hitNoDodge": "闪不开：要格挡  -{n}",
        "fight.ev.hitUnblockable": "这招挡不住  -{n}",
        "fight.ev.hitCounterOnly": "只有反击能挡  -{n}",
        "fight.ev.hit": "被击中  -{n}",
        "fight.ev.noStamina": "体力不足",
        "fight.ev.stunnedSelf": "晕眩中……",
        "fight.ev.tooFast": "太快了",
        "fight.ev.resting": "三连击完，歇一下",
        "fight.ev.dodging": "闪避中……",
        "fight.ev.dodgeNotReady": "闪避还没好",
        "fight.ev.blockDropped": "体力不足，格挡松开了",
        "fight.ev.guardBroken": "破防！  -{n}",
        "fight.ev.standBack": "架势恢复",
        "fight.ev.riposte": "回击！",
        "fight.ev.purple": "紫色挡不住：反击或闪避！",
        "fight.ev.white": "白色：只有反击能挡",
        "fight.ev.feint": "假动作！",
        "fight.ev.reads": "被看穿了：它换了防守",
        "fight.ev.stage": "{name}！",
        "fight.ev.staggered": "硬直！快打",
        "fight.ev.open": "破绽！快打",
        "fight.ev.stunned": "晕了！",
        "fight.ev.victory": "胜利！",
        "fight.ev.defeated": "战败",
        // ---- fight page: tags on the lines (pages/fight/lines-model.ts) and the screen ----
        "fight.tag.counter": "反击 {arrow}",
        "fight.tag.perfect": "完美 {arrow}",
        "fight.tag.dodge": "闪避",
        "fight.tag.riposte": "回击",
        "fight.tag.dodgeLeft": "← 闪",
        "fight.tag.dodgeRight": "闪 →",
        "fight.tag.dodgeBoth": "← 闪 →",
        "fight.tag.noDodge": "不可闪",
        "fight.dodgeButton": "闪避",
        "fight.state.open": "破绽",
        "fight.state.staggered": "硬直",
        "fight.state.roar": "{name}！",
        "fight.status.guardBroken": "破防",
        "fight.status.dodging": "闪避 {arrow}",
        "fight.status.blocking": "格挡 {arrow}",
        "fight.hp": "生命 {hp}/{max}",
        "fight.stamina": "体力 {n}",
        "fight.nameWithStage": "{name} · {stage}",
        "fight.skillListItem": "{name} {combo}",
        "fight.noSkills": "还没有技能（{level} 级学会第一个）",
        "fight.hint": "滑动 = 挥砍   ·   点怪物 = 刺击\n顺着红线划 = 反击（金色时 = 完美）\n按住一边 = 格挡 · 闪避：角落按钮，背离攻击\n紫色 = 挡不住 · 白色 = 只能反击 · 不可闪 = 格挡",
        "fight.youWin": "你赢了",
        "fight.youDied": "你倒下了",
        "fight.resultInfo": "{name}（第 {floor} 层）：{desc}",
        "fight.again": "再打一场",
        "fight.pickTitle": "或选一只怪物（第 1 到 10 层）：",
        "fight.pickButton": "{floor}. {name}",
        // ---- pause menu (pages/fight/pause-menu.ts; items from flow.ts and the tutorial) ----
        "fight.pause.button": "暂停",
        "fight.pause.title": "已暂停",
        "fight.pause.resume": "继续",
        "fight.pause.giveUp": "放弃",
        "fight.pause.giveUpNote": "放弃会结束这次下潜：\n经验保留，\n但会丢掉一半战利品。",
        "fight.pause.skipTutorial": "跳过教程",
        // ---- tutorial (core/data/tutorial.ts lessons by goal, pages/tutorial): read in a split second, keep short ----
        "tutorial.lesson.openSlash": "黄线是没护住的边，蓝线是护住的边。\n顺着黄线滑动，砍它。",
        "tutorial.lesson.stab": "点假人的中间，刺击。",
        "tutorial.lesson.guardedSlash": "现在砍上方的蓝线：\n护住的边会把刀弹开。",
        "tutorial.lesson.block": "红线是它要打来的方向。\n手指按住那一边，格挡。",
        "tutorial.lesson.counter": "更好的是反击：红线亮起时，\n朝箭头方向顺着它划，不掉血。",
        "tutorial.lesson.counterPerfect": "完美反击：等线变成金色，\n再顺着它划。假人会被晕住。",
        "tutorial.lesson.counterFeint": "假动作：红线会跳到另一边。\n等它跳过去，再反击新的线。",
        "tutorial.lesson.dodge": "紫色挡不住：要闪避。从右边来\n= 往左闪：按角落的 ← 按钮。",
        "tutorial.lesson.dodgeWrong": "现在故意闪错一次（→，迎上去），\n看看会怎样。它只会轻轻碰你。",
        "tutorial.lesson.perfectDodge": "从左边来 = 往 → 闪。在出手瞬间闪\n（标签变金）= 完美。然后马上砍。",
        "tutorial.lesson.counterWhite": "白色挡不住也闪不开：\n只能反击。顺着白线划。",
        "tutorial.lesson.defendRealSpeed": "现在是正常速度：反击红线\n（或格挡、闪避）。",
        "tutorial.lesson.skill": "一口气滑完：{combo} = {skill}。\n三连击，然后歇一下。",
        "tutorial.note.openSlash.1": "很好：干净地砍中了没护住的边。",
        "tutorial.note.openSlash.2": "蓝色是护住的边：刀被弹开了。砍黄线。",
        "tutorial.note.stab.1": "刺得好。",
        "tutorial.note.stab.2": "那是挥砍。手指不要动，点中间。",
        "tutorial.note.guardedSlash.1": "看到了吗？砍在护住的边几乎没伤害。",
        "tutorial.note.guardedSlash.2": "那边没护住。砍上方的蓝线。",
        "tutorial.note.block.1": "你还反击了它！",
        "tutorial.note.block.2": "挡住了。",
        "tutorial.note.block.3": "被打中了。在它出手前按住红线那一边。",
        "tutorial.note.counter.1": "反击成功，还是完美的！",
        "tutorial.note.counter.2": "反击成功：你不掉血，还砍中了它。",
        "tutorial.note.counter.3": "晚了：它已经出手了。线亮着的时候划。",
        "tutorial.note.counter.4": "划错线了。顺着红线、朝箭头方向划。",
        "tutorial.note.counter.5": "那是格挡。这次顺着红线划。",
        "tutorial.note.counter.6": "在它出手前顺着红线划。",
        "tutorial.note.counterPerfect.1": "完美！它晕了：快打它。",
        "tutorial.note.counterPerfect.2": "是反击，但早了。等线变成金色。",
        "tutorial.note.counterPerfect.3": "晚了：它已经出手了。一变金色就划。",
        "tutorial.note.counterPerfect.4": "顺着变金色的那条线划。",
        "tutorial.note.counterPerfect.5": "等金色出现，再顺着线划。",
        "tutorial.note.counterFeint.1": "你识破了假动作。",
        "tutorial.note.counterFeint.2": "那是假的一边：它跳走了。等它跳。",
        "tutorial.note.counterFeint.3": "晚了：新的线亮着时就划。",
        "tutorial.note.counterFeint.4": "顺着它跳到的那条线划。",
        "tutorial.note.counterFeint.5": "等线跳过去，再顺着新的线划。",
        "tutorial.note.dodge.1": "闪开了：背离攻击。",
        "tutorial.note.dodge.2": "方向错了：那是迎上去。往左闪，背离它。",
        "tutorial.note.dodge.3": "紫色能穿过格挡。按角落的 ← 按钮。",
        "tutorial.note.dodge.4": "在它出手前按角落的 ← 按钮（或在屏幕边缘往左一划）。",
        "tutorial.note.dodgeWrong.1": "看到了吗？闪错方向会撞上去。",
        "tutorial.note.dodgeWrong.2": "那是对的方向。这次试试 →。",
        "tutorial.note.dodgeWrong.3": "在它出手前按角落的 → 按钮。",
        "tutorial.note.perfectDodge.1": "完美！现在砍它！",
        "tutorial.note.perfectDodge.2": "闪开了，但早了。等它出手（金色）。",
        "tutorial.note.perfectDodge.3": "完美闪避，再砍一刀。",
        "tutorial.note.perfectDodge.4": "完美，但要趁它露出破绽时快点砍。",
        "tutorial.note.perfectDodge.5": "从左边来 = 往右闪（→）。",
        "tutorial.note.perfectDodge.6": "晚了。在它出手瞬间按 →。",
        "tutorial.note.counterWhite.1": "反击了白色攻击。",
        "tutorial.note.counterWhite.2": "格挡挡不住白色。顺着白线划。",
        "tutorial.note.counterWhite.3": "划错线或晚了。白线发光时顺着它划。",
        "tutorial.note.counterWhite.4": "白色也闪不开。顺着白线划。",
        "tutorial.note.defendRealSpeed.1": "正常速度下的反击，干得好。",
        "tutorial.note.defendRealSpeed.2": "这就是正常速度，干得好。",
        "tutorial.note.defendRealSpeed.3": "看准红线，顺着它划（或按住那一边）。",
        "tutorial.note.skill.1": "这就是技能！",
        "tutorial.note.skill.2": "太快了：两下之间稍停一下。",
        "tutorial.note.skill.rest": "三连击后要歇一下：等剑抬起来再划。",
        "tutorial.note.skill.slow": "太慢了：三下要一口气划完。",
        "tutorial.title": "训练 · 怎么战斗",
        "tutorial.skip": "跳过",
        "tutorial.progress": "第 {n}/{of} 课",
        "tutorial.progressDone": "完成",
        "tutorial.more": "还要 {n} 次",
        "tutorial.done.title": "训练完成",
        "tutorial.done.town.text": "干得好！第 1 层需要的都学会了。\n深渊之门在城镇里。\n首页的“怎么玩”可以再看一遍。",
        "tutorial.done.town.button": "去城镇",
        "tutorial.done.home.text": "干得好！所有招式都学会了。\n“怎么玩”随时可以再看。",
        "tutorial.done.home.button": "回到首页"
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/town-model.ts", ['cc', './character.ts', './character2.ts', './names.ts', './gear2.ts', './gear-view.ts', './town-text.ts'], function (exports) {
  var cclegacy, xpToNext, CHARACTER, raceName, genderName, SLOT_IDS, GEAR, fightNumbers, TOWN_TEXT;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      xpToNext = module.xpToNext;
    }, function (module) {
      CHARACTER = module.CHARACTER;
    }, function (module) {
      raceName = module.raceName;
      genderName = module.genderName;
    }, function (module) {
      SLOT_IDS = module.SLOT_IDS;
      GEAR = module.GEAR;
    }, function (module) {
      fightNumbers = module.fightNumbers;
    }, function (module) {
      TOWN_TEXT = module.TOWN_TEXT;
    }],
    execute: function () {
      exports('townView', townView);
      cclegacy._RF.push({}, "baaeavJ37FLv7zW/TSwvSCC", "town-model", undefined);
      function townView(c) {
        var next = xpToNext(c.level);
        var atCap = c.level >= CHARACTER.levelCap;
        var nums = fightNumbers(c);
        var num = function num(k) {
          return nums.find(function (n) {
            return n.key === k;
          }).text;
        };
        var worn = SLOT_IDS.filter(function (s) {
          return c.inventory.equipped[s];
        }).length;
        var points = TOWN_TEXT.points(c.statPoints, c.perkPoints);
        return {
          title: TOWN_TEXT.title,
          subtitle: TOWN_TEXT.subtitle,
          nameLine: TOWN_TEXT.nameLine(c.name, raceName(c.race), genderName(c.gender)),
          levelLine: TOWN_TEXT.level(c.level),
          xpLine: atCap ? TOWN_TEXT.xpMax : TOWN_TEXT.xp(c.xp, next),
          xpShare: atCap ? 1 : Math.max(0, Math.min(1, c.xp / next)),
          bodyLine: TOWN_TEXT.body(Number(num('maxHp')), Number(num('maxStamina')), num('armor')),
          purseLine: TOWN_TEXT.purse(c.gold, c.inventory.ore, c.inventory.potions),
          deepestLine: TOWN_TEXT.deepest(c.highestFloorCleared),
          pointsLine: points,
          places: [{
            id: 'gate',
            label: TOWN_TEXT.gate,
            primary: true
          }, {
            id: 'inventory',
            label: TOWN_TEXT.inventory(worn, c.inventory.bag.length, GEAR.bagSize),
            primary: false
          }, {
            id: 'blacksmith',
            label: TOWN_TEXT.blacksmith,
            primary: false
          }, {
            id: 'merchant',
            label: TOWN_TEXT.merchant,
            primary: false
          }, {
            id: 'character',
            label: points ? TOWN_TEXT.characterPoints : TOWN_TEXT.character,
            primary: !!points
          }],
          small: [{
            id: 'practice',
            label: TOWN_TEXT.practice
          }, {
            id: 'home',
            label: TOWN_TEXT.home
          }]
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/town-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './hit.ts', './portrait.ts', './ui-page.ts', './town-model.ts'], function (exports) {
  var _inheritsLoose, _createClass, cclegacy, wrapText, drawPortrait, UI, rgba, UiPage, townView;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      drawPortrait = module.drawPortrait;
    }, function (module) {
      UI = module.UI;
      rgba = module.rgba;
      UiPage = module.UiPage;
    }, function (module) {
      townView = module.townView;
    }],
    execute: function () {
      cclegacy._RF.push({}, "e0500aLEotLm67ikD/0wQEn", "town-page", undefined); // The town of Karaya between runs: the character, gold, ore and potions, and the places: the Abyss gate,
      var TownPage = exports('TownPage', /*#__PURE__*/function (_UiPage) {
        _inheritsLoose(TownPage, _UiPage);
        function TownPage(c, on, notice) {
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
        var _proto = TownPage.prototype;
        _proto.press = function press(p) {
          this.on[p]();
        };
        _proto.build = function build() {
          var _this2 = this;
          var v = townView(this.c);
          this.label(v.title, 56, 0, 600, UI.gold);
          this.label(v.subtitle, 24, 0, 552, UI.dim);
          this.leftLabel(v.nameLine, 24, -150, 490, UI.text);
          this.leftLabel(v.levelLine, 28, -150, 452, UI.gold);
          this.leftLabel(v.xpLine, 20, -150, 386, UI.text);
          this.leftLabel(v.bodyLine, 20, -150, 352, UI.text);
          this.leftLabel(v.purseLine, 22, -150, 316, UI.gold);
          this.leftLabel(v.deepestLine, 20, -150, 280, UI.dim);
          if (v.pointsLine) this.label(v.pointsLine, 22, 0, 222, UI.cyan);
          v.places.forEach(function (p, i) {
            return _this2.button(0, 150 - i * 100, 500, 86, p.label, function () {
              return _this2.press(p.id);
            }, {
              primary: p.primary,
              size: 28
            });
          });
          v.small.forEach(function (p, i) {
            return _this2.button(i === 0 ? -130 : 130, -360, 230, 70, p.label, function () {
              return _this2.press(p.id);
            }, {
              size: 24
            });
          });
          if (this.notice) this.label(wrapText(this.notice, 56), 20, 0, -450, UI.red);
        };
        _proto.drawExtra = function drawExtra(g) {
          var v = townView(this.c);
          g.fillColor = UI.panel;
          g.roundRect(-360, 258, 720, 262, 18);
          g.fill();
          g.fillColor = rgba(45, 45, 58);
          g.roundRect(-150, 406, 480, 14, 6);
          g.fill();
          if (v.xpShare > 0) {
            g.fillColor = rgba(140, 110, 255);
            g.roundRect(-150, 406, 480 * v.xpShare, 14, 6);
            g.fill();
          }
          drawPortrait(g, -265, 372, 0.42, this.c.race, this.c.gender, this.c.appearance);
        };
        _createClass(TownPage, [{
          key: "view",
          get: function get() {
            return townView(this.c);
          }
        }]);
        return TownPage;
      }(UiPage));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/town-text.ts", ['cc', './i18n.ts'], function (exports) {
  var cclegacy, t, tn;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      t = module.t;
      tn = module.tn;
    }],
    execute: function () {
      cclegacy._RF.push({}, "d365e1KwRpFQ48+xECDlw3z", "town-text", undefined);
      var TOWN_TEXT = exports('TOWN_TEXT', {
        get title() {
          return t('town.title');
        },
        get subtitle() {
          return t('town.subtitle');
        },
        level: function level(n) {
          return t('town.level', {
            n: n
          });
        },
        xp: function xp(_xp, next) {
          return t('town.xp', {
            xp: _xp,
            next: next
          });
        },
        get xpMax() {
          return t('town.xpMax');
        },
        body: function body(hp, stamina, taken) {
          return t('town.body', {
            hp: hp,
            stamina: stamina,
            taken: taken
          });
        },
        purse: function purse(gold, ore, potions) {
          return t('town.purse', {
            gold: gold,
            ore: ore,
            potions: potions
          });
        },
        deepest: function deepest(floor) {
          return floor > 0 ? t('town.deepest', {
            floor: floor
          }) : t('town.deepestNone');
        },
        points: function points(stat, perk) {
          if (stat > 0 && perk > 0) return t('town.pointsBoth', {
            stat: tn('town.statPoints', stat),
            perk: tn('town.perkPoints', perk)
          });
          if (stat > 0) return t('town.pointsOne', {
            points: tn('town.statPoints', stat)
          });
          if (perk > 0) return t('town.pointsOne', {
            points: tn('town.perkPoints', perk)
          });
          return '';
        },
        /** "Kara · Orc male" */
        nameLine: function nameLine(name, race, gender) {
          return t('town.nameLine', {
            name: name,
            race: race,
            gender: gender
          });
        },
        get gate() {
          return t('town.gate');
        },
        inventory: function inventory(worn, bag, size) {
          return t('town.inventory', {
            worn: worn,
            bag: bag,
            size: size
          });
        },
        get blacksmith() {
          return t('town.blacksmith');
        },
        get merchant() {
          return t('town.merchant');
        },
        get character() {
          return t('town.character');
        },
        get characterPoints() {
          return t('town.characterPoints');
        },
        get practice() {
          return t('town.practice');
        },
        get home() {
          return t('town.home');
        }
      });
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/town.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character.ts', './gear2.ts', './gear.ts', './run.ts'], function (exports) {
  var _extends, cclegacy, copyCharacter, addGold, GEAR, MERCHANT, findPiece, sellPrice, upgradeCost, merchantStock, merchantPrice, checkpointFloors;
  return {
    setters: [function (module) {
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      copyCharacter = module.copyCharacter;
      addGold = module.addGold;
    }, function (module) {
      GEAR = module.GEAR;
      MERCHANT = module.MERCHANT;
    }, function (module) {
      findPiece = module.findPiece;
      sellPrice = module.sellPrice;
      upgradeCost = module.upgradeCost;
      merchantStock = module.merchantStock;
      merchantPrice = module.merchantPrice;
    }, function (module) {
      checkpointFloors = module.checkpointFloors;
    }],
    execute: function () {
      exports({
        buyPiece: buyPiece,
        buyPotion: buyPotion,
        equip: equip,
        merchantLevel: merchantLevel,
        merchantOffers: merchantOffers,
        sellPiece: sellPiece,
        unequip: unequip,
        upgradePiece: upgradePiece
      });
      cclegacy._RF.push({}, "180f90q7ltJiqrfClalLGS+", "town", undefined);
      var fail = function fail(reason) {
        return {
          ok: false,
          reason: reason
        };
      };
      var ok = function ok(value) {
        return {
          ok: true,
          value: value
        };
      };
      function inTown(c) {
        return c.run ? 'not during a run' : null;
      }

      /** Wears a piece from the bag; the piece worn in that slot (if any) goes into the bag in its place. */
      function equip(c, id) {
        var why = inTown(c);
        if (why) return fail(why);
        var f = findPiece(c.inventory, id);
        if (!f) return fail('no such piece');
        if (f.where !== 'bag') return fail('already worn');
        var out = copyCharacter(c);
        var i = out.inventory.bag.findIndex(function (p) {
          return p.id === id;
        });
        var piece = out.inventory.bag[i];
        var old = out.inventory.equipped[piece.slot];
        out.inventory.bag.splice(i, 1);
        if (old) out.inventory.bag.splice(i, 0, old);
        out.inventory.equipped[piece.slot] = piece;
        return ok(out);
      }

      /** Takes off the piece in a slot into the bag (needs a free place in the bag). */
      function unequip(c, slot) {
        var why = inTown(c);
        if (why) return fail(why);
        var p = c.inventory.equipped[slot];
        if (!p) return fail('nothing worn there');
        if (c.inventory.bag.length >= GEAR.bagSize) return fail('the bag is full');
        var out = copyCharacter(c);
        out.inventory.bag.push(out.inventory.equipped[slot]);
        out.inventory.equipped[slot] = null;
        return ok(out);
      }

      /** Sells a piece from the bag (worn pieces are taken off first) for its sell price. */
      function sellPiece(c, id) {
        var why = inTown(c);
        if (why) return fail(why);
        var f = findPiece(c.inventory, id);
        if (!f) return fail('no such piece');
        if (f.where !== 'bag') return fail('take it off first');
        var gold = sellPrice(f.piece);
        var out = addGold(copyCharacter(c), gold);
        out.inventory.bag = out.inventory.bag.filter(function (p) {
          return p.id !== id;
        });
        return ok({
          character: out,
          gold: out.gold - c.gold
        });
      }

      /** The blacksmith: +1 on a worn or bagged piece for gold and ore (always succeeds; an agent's choice). */
      function upgradePiece(c, id) {
        var why = inTown(c);
        if (why) return fail(why);
        var f = findPiece(c.inventory, id);
        if (!f) return fail('no such piece');
        var cost = upgradeCost(f.piece);
        if (!cost) return fail('already at +' + GEAR.maxUpgrade);
        if (c.gold < cost.gold) return fail('not enough gold');
        if (c.inventory.ore < cost.ore) return fail('not enough ore');
        var out = copyCharacter(c);
        out.gold -= cost.gold;
        out.inventory.ore -= cost.ore;
        var g = findPiece(out.inventory, id);
        g.piece.upgrade += 1;
        return ok(out);
      }

      /** The item level of the merchant's basic gear: the deepest checkpoint this character has opened. */
      function merchantLevel(c) {
        var cps = checkpointFloors(c);
        return cps[cps.length - 1];
      }

      /** What the merchant sells today: one Common piece per slot at merchantLevel. */
      function merchantOffers(c) {
        return merchantStock(merchantLevel(c)).map(function (piece) {
          return {
            piece: piece,
            price: merchantPrice(piece)
          };
        });
      }

      /** Buys the merchant's piece for a slot into the bag. */
      function buyPiece(c, slot) {
        var why = inTown(c);
        if (why) return fail(why);
        var offer = merchantOffers(c).find(function (o) {
          return o.piece.slot === slot;
        });
        if (!offer) return fail('not for sale');
        if (c.gold < offer.price) return fail('not enough gold');
        if (c.inventory.bag.length >= GEAR.bagSize) return fail('the bag is full');
        var out = copyCharacter(c);
        out.gold -= offer.price;
        var piece = _extends({}, offer.piece, {
          extras: [],
          id: out.inventory.nextId
        });
        out.inventory.nextId += 1;
        out.inventory.bag.push(piece);
        return ok({
          character: out,
          piece: piece
        });
      }

      /** Buys one healing potion (MERCHANT.potionPrice; at most MERCHANT.potionMax carried). */
      function buyPotion(c) {
        var why = inTown(c);
        if (why) return fail(why);
        if (c.inventory.potions >= MERCHANT.potionMax) return fail('you carry the most potions you can');
        if (c.gold < MERCHANT.potionPrice) return fail('not enough gold');
        var out = copyCharacter(c);
        out.gold -= MERCHANT.potionPrice;
        out.inventory.potions += 1;
        return ok(out);
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tune-panel.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './clipboard.ts', './audio.ts', './audio-settings.ts', './config2.ts', './tune-store.ts', './tune-values.ts', './i18n.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _createClass, cclegacy, Color, Node, Layers, UITransform, Graphics, makeLabel, copyText, toggleMuted, playSound, setVolume, audioSettings, volumeAtFraction, soundLabel, TUNE_LAYOUT, TUNE_SOUND_ROW, TUNE_SLIDERS, TUNE_TEXT, tuneValues, resetTuneValues, setTuneValue, tuneRows, defaultTuneValues, valueAtFraction, changesText, changedLines, formatValue, fractionOf, coreChanged, coreNote, coreNoteSentence, cappedLines, t, language;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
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
      toggleMuted = module.toggleMuted;
      playSound = module.playSound;
      setVolume = module.setVolume;
      audioSettings = module.audioSettings;
    }, function (module) {
      volumeAtFraction = module.volumeAtFraction;
      soundLabel = module.soundLabel;
    }, function (module) {
      TUNE_LAYOUT = module.TUNE_LAYOUT;
      TUNE_SOUND_ROW = module.TUNE_SOUND_ROW;
      TUNE_SLIDERS = module.TUNE_SLIDERS;
      TUNE_TEXT = module.TUNE_TEXT;
    }, function (module) {
      tuneValues = module.tuneValues;
      resetTuneValues = module.resetTuneValues;
      setTuneValue = module.setTuneValue;
    }, function (module) {
      tuneRows = module.tuneRows;
      defaultTuneValues = module.defaultTuneValues;
      valueAtFraction = module.valueAtFraction;
      changesText = module.changesText;
      changedLines = module.changedLines;
      formatValue = module.formatValue;
      fractionOf = module.fractionOf;
      coreChanged = module.coreChanged;
      coreNote = module.coreNote;
      coreNoteSentence = module.coreNoteSentence;
      cappedLines = module.cappedLines;
    }, function (module) {
      t = module.t;
      language = module.language;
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
      var C_FAINT = rgba(95, 95, 108);
      var BOTTOM = ['reset', 'copy', 'close'];
      /** Index used for the sound row (volume track + on/off switch) where a slider index is expected. */
      var SOUND_ROW = TUNE_SLIDERS.length;
      /** The rows top to bottom (comfort sliders, sound, the "Practice only" heading, rule sliders) and the change list. */
      var LAYOUT = tuneRows();
      /** Name-line y of every slider (by TUNE_SLIDERS index) and of the sound row (at SOUND_ROW). */
      var ROW_Y = [];
      var HEADING_Y = 0;
      for (var _iterator = _createForOfIteratorHelperLoose(LAYOUT.rows), _step; !(_step = _iterator()).done;) {
        var r = _step.value;
        if (r.kind === 'slider') ROW_Y[r.index] = r.y;else if (r.kind === 'sound') ROW_Y[SOUND_ROW] = r.y;else HEADING_Y = r.y;
      }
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
          this.soundRowLabel = void 0;
          this.bottomLabels = [];
          /** Finger id -> what it went down on: a slider row, a bottom button, or nothing. */
          this.fingers = {};
          this.openedWith = null;
          this.notice = null;
          this.fightRunning = true;
          /** Opened from a fight that gives rewards: the rule sliders are greyed and do not move. */
          this.rulesLocked = false;
          this.headingLabel = void 0;
          this.headingNote = void 0;
          this.halfW = halfW;
          this.halfH = halfH;
          this.onClose = onClose;
          var btn = this.addNode(parent, 'tune-button');
          this.buttonG = btn.addComponent(Graphics);
          this.buttonLabel = makeLabel(btn, t('tune.button'), 26, TUNE_LAYOUT.buttonX, TUNE_LAYOUT.buttonY, C_TEXT);
          this.panel = this.addNode(parent, 'tune-panel');
          this.g = this.panel.addComponent(Graphics);
          makeLabel(this.panel, t('tune.title'), 34, 0, TUNE_LAYOUT.titleY, C_GOLD);
          // Chinese rows at 20 (smaller Chinese is hard to read); English keeps the layout's 18.
          var rowFont = language() === 'zh' ? 20 : TUNE_LAYOUT.rowFont;
          TUNE_SLIDERS.forEach(function (_, i) {
            return _this.rowLabels.push(makeLabel(_this.panel, '', rowFont, 0, _this.rowY(i), C_TEXT));
          });
          this.soundRowLabel = makeLabel(this.panel, '', rowFont, 0, this.rowY(SOUND_ROW), C_TEXT);
          this.headingLabel = makeLabel(this.panel, TUNE_TEXT.rulesHeading, 24, 0, HEADING_Y, C_GOLD);
          this.headingNote = makeLabel(this.panel, '', language() === 'zh' ? 20 : 18, 0, HEADING_Y - 25, C_DIM);
          this.changesLabel = makeLabel(this.panel, '', language() === 'zh' ? 20 : 19, 0, LAYOUT.changesTopY, C_TEXT);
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
         * @param rulesLocked true in a fight that gives rewards: the rule sliders are greyed (config.ts TuneGroup).
         */;
        _proto.open = function open(fightRunning, rulesLocked) {
          if (fightRunning === void 0) {
            fightRunning = true;
          }
          if (rulesLocked === void 0) {
            rulesLocked = false;
          }
          if (this.isOpen) return;
          this.fightRunning = fightRunning;
          this.rulesLocked = rulesLocked;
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
          if (slider < 0 && this.soundSwitchAt(x, y)) {
            this.fingers[id] = {
              slider: slider,
              button: null,
              soundSwitch: true
            };
            return;
          }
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
          if (f && f.soundSwitch && this.soundSwitchAt(x, y)) {
            toggleMuted();
            playSound('tap');
            this.redraw();
            return;
          }
          if (!f || !f.button || this.bottomAt(x, y) !== f.button) return;
          if (f.button === 'reset') {
            resetTuneValues();
            this.redraw();
          } else if (f.button === 'copy') this.copy();else this.close();
        }

        // ---------------- actions ----------------
        ;

        _proto.drag = function drag(i, x) {
          if (i === SOUND_ROW) {
            setVolume(volumeAtFraction((x + TUNE_LAYOUT.trackHalfW) / (2 * TUNE_LAYOUT.trackHalfW)));
            this.redraw();
            return;
          }
          var s = TUNE_SLIDERS[i];
          if (this.rulesLocked && s.group === 'rules') return; // greyed: the rule values do not reach this fight
          setTuneValue(s.key, valueAtFraction(s, (x + TUNE_LAYOUT.trackHalfW) / (2 * TUNE_LAYOUT.trackHalfW)));
          this.redraw();
        };
        _proto.copy = function copy() {
          var _this2 = this;
          copyText(changesText(tuneValues())).then(function (ok) {
            _this2.notice = {
              text: ok ? t('tune.copied') : t('tune.cantCopy'),
              leftMs: TUNE_LAYOUT.noticeMs
            };
            if (_this2.isOpen) _this2.redraw();
          });
        }

        // ---------------- hit tests ----------------
        ;

        _proto.rowY = function rowY(i) {
          return ROW_Y[i];
        };
        _proto.trackY = function trackY(i) {
          return this.rowY(i) - TUNE_LAYOUT.trackDy;
        };
        _proto.bottomX = function bottomX(i) {
          return (i - 1) * (TUNE_LAYOUT.bottomButtonW + TUNE_LAYOUT.bottomButtonGap);
        };
        _proto.sliderAt = function sliderAt(x, y) {
          if (Math.abs(x) > TUNE_LAYOUT.trackHalfW + TUNE_LAYOUT.knobRadius * 2) return -1;
          for (var i = 0; i <= SOUND_ROW; i++) if (Math.abs(y - this.trackY(i)) <= TUNE_LAYOUT.trackHitH / 2) return i;
          return -1;
        }

        /** The sound row's name line: tap to turn sound on or off. */;
        _proto.soundSwitchAt = function soundSwitchAt(x, y) {
          return Math.abs(x) <= TUNE_LAYOUT.trackHalfW && Math.abs(y - this.rowY(SOUND_ROW)) <= TUNE_SOUND_ROW.toggleHitHalfH;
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
            var grey = _this3.rulesLocked && s.group === 'rules';
            var label = _this3.rowLabels[i];
            label.string = t('tune.row', {
              name: s.name,
              value: formatValue(s, v[s.key]),
              "default": formatValue(s, d[s.key])
            });
            label.color = grey ? C_FAINT : changed ? C_GOLD : C_TEXT;
            var y = _this3.trackY(i);
            var x0 = -TUNE_LAYOUT.trackHalfW;
            var w = 2 * TUNE_LAYOUT.trackHalfW;
            var kx = x0 + Math.max(0, Math.min(1, fractionOf(s, v[s.key]))) * w;
            g.fillColor = rgba(50, 50, 64);
            g.roundRect(x0, y - 5, w, 10, 5);
            g.fill();
            g.fillColor = grey ? rgba(70, 70, 82) : changed ? rgba(200, 160, 40) : rgba(90, 130, 200);
            if (kx > x0) {
              g.roundRect(x0, y - 5, kx - x0, 10, 5);
              g.fill();
            }
            // The default: a thin white tick across the track.
            var dx = x0 + Math.max(0, Math.min(1, fractionOf(s, d[s.key]))) * w;
            g.fillColor = rgba(235, 235, 240, grey ? 70 : 200);
            g.rect(dx - 2, y - 14, 4, 28);
            g.fill();
            g.fillColor = grey ? rgba(100, 100, 112) : changed ? C_GOLD : rgba(220, 230, 255);
            g.strokeColor = rgba(20, 20, 30);
            g.lineWidth = 3;
            g.circle(kx, y, TUNE_LAYOUT.knobRadius);
            g.fill();
            g.stroke();
          });
          this.drawSoundRow(g);
          this.headingLabel.color = this.rulesLocked ? C_DIM : C_GOLD;
          this.headingNote.string = this.rulesLocked ? TUNE_TEXT.rulesLocked : TUNE_TEXT.rulesNote;
          this.headingNote.color = this.rulesLocked ? rgba(255, 150, 120) : C_DIM;
          var lines = changedLines(v);
          // A locked panel cannot change this fight's rules (Reset all only changes them for Practice).
          var changedNow = !this.rulesLocked && this.openedWith !== null && coreChanged(this.openedWith, v);
          var note = coreNote(changedNow, this.fightRunning);
          var header = note ? t('tune.changedHeaderNote', {
            note: note
          }) : t('tune.changedHeader');
          var sentence = coreNoteSentence(changedNow, this.fightRunning);
          this.changesLabel.string = lines.length ? [header].concat(cappedLines(lines, LAYOUT.changesMaxLines - 1)).join('\n') : t('tune.nothingChanged') + (sentence ? '\n' + sentence : '');
          this.changesLabel.color = lines.length ? C_TEXT : C_DIM;
          var texts = [t('tune.reset'), this.notice ? this.notice.text : t('tune.copy'), t('common.close')];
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
        }

        /** The sound row: "Sound: on · 80%  (tap here: off)" and a volume track (dimmed while sound is off). */;
        _proto.drawSoundRow = function drawSoundRow(g) {
          var a = audioSettings();
          this.soundRowLabel.string = t('tune.soundRow', {
            sound: soundLabel(a),
            action: t(a.muted ? 'tune.turnOn' : 'tune.turnOff')
          });
          this.soundRowLabel.color = a.muted ? C_DIM : C_TEXT;
          var y = this.trackY(SOUND_ROW);
          var x0 = -TUNE_LAYOUT.trackHalfW;
          var w = 2 * TUNE_LAYOUT.trackHalfW;
          var kx = x0 + Math.max(0, Math.min(1, a.volume)) * w;
          g.fillColor = rgba(50, 50, 64);
          g.roundRect(x0, y - 5, w, 10, 5);
          g.fill();
          g.fillColor = a.muted ? rgba(80, 80, 95) : rgba(90, 200, 170);
          if (kx > x0) {
            g.roundRect(x0, y - 5, kx - x0, 10, 5);
            g.fill();
          }
          g.fillColor = a.muted ? rgba(120, 120, 135) : rgba(200, 255, 240);
          g.strokeColor = rgba(20, 20, 30);
          g.lineWidth = 3;
          g.circle(kx, y, TUNE_LAYOUT.knobRadius);
          g.fill();
          g.stroke();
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

System.register("chunks:///_virtual/tune-values.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './tuning.ts', './config.ts', './config2.ts', './i18n.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, DEFAULT_TUNING, FIGHT_SPEED, FIGHT_INPUT, TUNE_SLIDERS, TUNE_TEXT, TUNE_STORAGE_KEY, TUNE_SOUND_ROW, TUNE_LAYOUT, t;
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
      TUNE_TEXT = module.TUNE_TEXT;
      TUNE_STORAGE_KEY = module.TUNE_STORAGE_KEY;
      TUNE_SOUND_ROW = module.TUNE_SOUND_ROW;
      TUNE_LAYOUT = module.TUNE_LAYOUT;
    }, function (module) {
      t = module.t;
    }],
    execute: function () {
      exports({
        cappedLines: cappedLines,
        changedLines: changedLines,
        changesText: changesText,
        coreChanged: coreChanged,
        coreNote: coreNote,
        coreNoteSentence: coreNoteSentence,
        coreTuning: coreTuning,
        defaultTuneValues: defaultTuneValues,
        fightTuning: fightTuning,
        formatValue: formatValue,
        fractionOf: fractionOf,
        groupKeys: groupKeys,
        loadTuneValues: loadTuneValues,
        saveTuneValues: saveTuneValues,
        sliderDef: sliderDef,
        snapToSlider: snapToSlider,
        tuneRows: tuneRows,
        valueAtFraction: valueAtFraction
      });
      cclegacy._RF.push({}, "c3416saSglPpp/mw4NS9O6n", "tune-values", undefined);
      function defaultTuneValues() {
        return {
          gameSpeed: FIGHT_SPEED["default"],
          monsterWindupScale: DEFAULT_TUNING.monsterWindupScale,
          monsterHoldLv1Ms: DEFAULT_TUNING.monsterHoldLv1Ms,
          monsterStrikeMs: DEFAULT_TUNING.monsterStrikeMs,
          monsterGapLv1Ms: DEFAULT_TUNING.monsterGapLv1Ms,
          playerChainGapMs: DEFAULT_TUNING.playerChainGapMs,
          playerChainPauseMs: DEFAULT_TUNING.playerChainPauseMs,
          blockStaminaCost: DEFAULT_TUNING.blockStaminaCost,
          playerDamageScale: DEFAULT_TUNING.playerDamageScale,
          monsterDamageScale: DEFAULT_TUNING.monsterDamageScale,
          counterStaggerMs: DEFAULT_TUNING.counterStaggerMs,
          counterPerfectLv1Ms: DEFAULT_TUNING.counterPerfectLv1Ms,
          counterPerfectDamageMult: DEFAULT_TUNING.counterPerfectDamageMult,
          staminaRegenScale: DEFAULT_TUNING.staminaRegenScale,
          dodgeWindowMs: DEFAULT_TUNING.dodgeWindowMs,
          perfectDodgeWindowMs: DEFAULT_TUNING.perfectDodgeWindowMs,
          dodgeExposedMs: DEFAULT_TUNING.dodgeExposedMs,
          dodgeStaminaCost: DEFAULT_TUNING.dodgeStaminaCost,
          swipeMinDist: FIGHT_INPUT.swipeMinDist,
          holdMs: FIGHT_INPUT.holdMs,
          screenShake: 1,
          hitPause: 1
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
        if (s.unit === 'x') return t('tune.unit.x', {
          v: v.toFixed(2)
        });
        if (s.unit === 'ms') return t('tune.unit.ms', {
          v: Math.round(v)
        });
        if (s.unit === 'px') return t('tune.unit.px', {
          v: Math.round(v)
        });
        return String(Math.round(v * 100) / 100);
      }

      /** One line per changed value, in slider order: "Monster strike: 150 ms → 200 ms". */
      function changedLines(values) {
        var d = defaultTuneValues();
        var out = [];
        for (var _iterator = _createForOfIteratorHelperLoose(TUNE_SLIDERS), _step; !(_step = _iterator()).done;) {
          var s = _step.value;
          if (values[s.key] !== d[s.key]) out.push(t('tune.changedLine', {
            name: s.name,
            from: formatValue(s, d[s.key]),
            to: formatValue(s, values[s.key])
          }));
        }
        return out;
      }

      /** The text the Copy button puts on the clipboard. */
      function changesText(values) {
        var lines = changedLines(values);
        return lines.length ? t('tune.copyHeader') + '\n' + lines.join('\n') : t('tune.copyNone');
      }

      /** The core's part of the values, for createFight({ tuning }). */
      function coreTuning(values) {
        return {
          monsterWindupScale: values.monsterWindupScale,
          monsterHoldLv1Ms: values.monsterHoldLv1Ms,
          monsterStrikeMs: values.monsterStrikeMs,
          monsterGapLv1Ms: values.monsterGapLv1Ms,
          playerChainGapMs: values.playerChainGapMs,
          playerChainPauseMs: values.playerChainPauseMs,
          blockStaminaCost: values.blockStaminaCost,
          playerDamageScale: values.playerDamageScale,
          monsterDamageScale: values.monsterDamageScale,
          counterStaggerMs: values.counterStaggerMs,
          counterPerfectLv1Ms: values.counterPerfectLv1Ms,
          counterPerfectDamageMult: values.counterPerfectDamageMult,
          staminaRegenScale: values.staminaRegenScale,
          dodgeWindowMs: values.dodgeWindowMs,
          perfectDodgeWindowMs: values.perfectDodgeWindowMs,
          dodgeExposedMs: values.dodgeExposedMs,
          dodgeStaminaCost: values.dodgeStaminaCost
        };
      }

      /**
       * The createFight tuning of a fight. `rulesApply` = Practice or the tutorial: the player's rule values. A fight
       * that gives rewards gets the game's own rule values whatever the panel says (config.ts TuneGroup); its comfort
       * values (speed, gestures, shake, hit pause) are read by the page, not here.
       */
      function fightTuning(values, rulesApply) {
        return coreTuning(rulesApply ? values : defaultTuneValues());
      }

      /** The keys of one group, in slider order. */
      function groupKeys(group) {
        return TUNE_SLIDERS.filter(function (s) {
          return s.group === group;
        }).map(function (s) {
          return s.key;
        });
      }

      /** One row of the panel: a slider (index into TUNE_SLIDERS), the sound row, or the "Practice only" heading. */

      /**
       * The panel's rows top to bottom with the y of their name line: the comfort sliders, the sound row, the
       * "Practice only" heading, the rule sliders. `changesTopY` = the first line of the change list, `changesMaxLines`
       * = how many lines fit above the bottom buttons.
       */
      function tuneRows() {
        var T = TUNE_LAYOUT;
        var rows = [];
        var y = T.firstRowY;
        TUNE_SLIDERS.forEach(function (s, index) {
          if (s.group === 'comfort') {
            rows.push({
              kind: 'slider',
              index: index,
              y: y
            });
            y -= T.rowGap;
          }
        });
        rows.push({
          kind: 'sound',
          y: y
        });
        y -= T.rowGap;
        rows.push({
          kind: 'heading',
          y: y
        });
        y -= T.headingH;
        TUNE_SLIDERS.forEach(function (s, index) {
          if (s.group === 'rules') {
            rows.push({
              kind: 'slider',
              index: index,
              y: y
            });
            y -= T.rowGap;
          }
        });
        var lastTrackY = y + T.rowGap - T.trackDy;
        var changesTopY = lastTrackY - TUNE_SOUND_ROW.changesGap;
        var buttonsTop = T.buttonsY + T.bottomButtonH / 2;
        var changesMaxLines = Math.max(1, Math.floor((changesTopY - buttonsTop) / T.changesLineH));
        return {
          rows: rows,
          changesTopY: changesTopY,
          changesMaxLines: changesMaxLines
        };
      }

      /** At most `max` lines: the first ones, then "... and n more" in the last place. Copy still copies all. */
      function cappedLines(lines, max) {
        if (lines.length <= max) return lines.slice();
        var keep = Math.max(0, max - 1);
        return [].concat(lines.slice(0, keep), [TUNE_TEXT.more(lines.length - keep)]);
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
        return t(fightRunning ? 'tune.noteRestart' : 'tune.noteNext');
      }

      /** The same note as a sentence of its own (under "Nothing changed"), '' when there is nothing to say. */
      function coreNoteSentence(coreValuesChanged, fightRunning) {
        if (!coreValuesChanged) return '';
        return t(fightRunning ? 'tune.noteRestartSentence' : 'tune.noteNextSentence');
      }

      /** Saved values on top of the defaults; unknown keys, non-numbers and broken JSON are ignored (so values saved
       * by older builds under removed keys, e.g. parryWindowMs, monsterHoldMs, monsterGapScale, playerStrikeGapMs, do
       * nothing). */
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
        monsterHoldLv1Ms: MONSTER_TIMING.holdAnchors[0].ms,
        monsterStrikeMs: MONSTER_TIMING.strikeMs,
        monsterGapLv1Ms: MONSTER_TIMING.gapAnchors[0].ms,
        playerChainGapMs: PLAYER_TIMING.chainGapMs,
        playerChainPauseMs: PLAYER_TIMING.chainPauseMs,
        blockStaminaCost: COMBAT.staminaCost.blockPerHit,
        playerDamageScale: 1,
        monsterDamageScale: 1,
        counterStaggerMs: COMBAT.counter.staggerMs,
        counterPerfectLv1Ms: MONSTER_TIMING.perfectAnchors[0].ms,
        counterPerfectDamageMult: COMBAT.counter.perfectDamageMult,
        staminaRegenScale: 1,
        dodgeWindowMs: COMBAT.dodgeMs,
        perfectDodgeWindowMs: COMBAT.dodge.perfectWindowMs,
        dodgeExposedMs: COMBAT.dodge.exposedMs,
        dodgeStaminaCost: COMBAT.staminaCost.dodge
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

System.register("chunks:///_virtual/tutorial-model.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './character2.ts', './combat.ts', './monsters.ts', './skills.ts', './tutorial.ts', './i18n.ts', './names.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, SKILL_UNLOCKS, PLAYER_TIMING, TRAINING_DUMMY_ID, SKILLS, TUTORIAL_LESSONS, TUTORIAL, t, skillName;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      SKILL_UNLOCKS = module.SKILL_UNLOCKS;
    }, function (module) {
      PLAYER_TIMING = module.PLAYER_TIMING;
    }, function (module) {
      TRAINING_DUMMY_ID = module.TRAINING_DUMMY_ID;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      TUTORIAL_LESSONS = module.TUTORIAL_LESSONS;
      TUTORIAL = module.TUTORIAL;
    }, function (module) {
      t = module.t;
    }, function (module) {
      skillName = module.skillName;
    }],
    execute: function () {
      exports({
        currentLesson: currentLesson,
        feedTutorial: feedTutorial,
        firstSkillToLearn: firstSkillToLearn,
        isFinished: isFinished,
        lessonFightOptions: lessonFightOptions,
        lessons: lessons,
        newTutorial: newTutorial,
        tutorialMarksShown: tutorialMarksShown,
        tutorialView: tutorialView
      });
      cclegacy._RF.push({}, "17b13/JeAFD/IXjfDINQY1b", "tutorial-model", undefined); // The tutorial's lessons without the engine: which lesson is on, what it waits for, when it is done, and what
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
      /** The first skill the character will learn (or the first of all when he knows every one). */
      function firstSkillToLearn(c) {
        for (var _iterator = _createForOfIteratorHelperLoose(SKILL_UNLOCKS), _step; !(_step = _iterator()).done;) {
          var u = _step.value;
          if (!c || !(c.skills[u.id] > 0)) return u.id;
        }
        return SKILL_UNLOCKS[0].id;
      }
      function newTutorial(skillId) {
        return {
          index: 0,
          count: 0,
          note: '',
          reeling: false,
          windupKind: null,
          feinted: false,
          comboDone: 0,
          lastStrikeAtMs: null,
          skillId: skillId
        };
      }
      function lessons() {
        return TUTORIAL_LESSONS;
      }

      /**
       * The tutorial's marks over the fight (lesson panel and line, Skip, the arrow or glow, the combo line) show only
       * while no fight panel (Tune, What's new, Pause) is open: they were drawn on top of the Tune panel (WeChat
       * simulator, build 16). The lesson's own clock (the pause before the next lesson) waits with them. The end cover
       * is not affected: no panel opens under it.
       */
      function tutorialMarksShown(openPanel) {
        return openPanel === null;
      }
      function isFinished(s) {
        return s.index >= TUTORIAL_LESSONS.length;
      }
      function currentLesson(s) {
        return isFinished(s) ? null : TUTORIAL_LESSONS[s.index];
      }
      function skillCombo(skillId) {
        var k = SKILLS.find(function (x) {
          return x.id === skillId;
        });
        return k ? k.combo.slice() : [];
      }

      /** The createFight options of a lesson: the dummy, its script, the slow or real speed, the taught skill. */
      function lessonFightOptions(s) {
        var _opts$skillRanks;
        var l = currentLesson(s);
        var opts = {
          monsterId: TRAINING_DUMMY_ID,
          script: l ? l.script.slice() : [],
          skillRanks: {}
        };
        if (l && l.slow) {
          opts.tuning = {
            monsterWindupScale: TUTORIAL.slow.windupScale,
            monsterGapLv1Ms: TUTORIAL.slow.gapLv1Ms,
            perfectDodgeWindowMs: TUTORIAL.slow.perfectDodgeWindowMs
          };
        }
        // The combo lesson uses the real chain (three strikes 0.2 s apart fit in it; R-20261209-0026).
        if (l && l.goal === 'skill') opts.skillRanks = (_opts$skillRanks = {}, _opts$skillRanks[s.skillId] = 1, _opts$skillRanks);
        return opts;
      }
      function done(s, note) {
        s.count++;
        s.note = note;
        var l = currentLesson(s);
        if (l && s.count >= l.need) {
          s.index++;
          s.count = 0;
          s.reeling = false;
          s.comboDone = 0;
          s.lastStrikeAtMs = null;
          return true;
        }
        return false;
      }

      /**
       * Feeds one frame's fight events to the lesson. Returns true when the lesson was finished by them (the page
       * then starts the next lesson's fight). Wrong tries only change `note`.
       */
      function feedTutorial(s, events) {
        for (var _iterator2 = _createForOfIteratorHelperLoose(events), _step2; !(_step2 = _iterator2()).done;) {
          var e = _step2.value;
          var l = currentLesson(s);
          if (!l) return false;
          // The free block that ends an attack hit by a normal counter is part of the counter, not a block.
          if (e.type === 'blocked' && e.countered) continue;
          if (e.type === 'windupStart') {
            s.windupKind = e.kind;
            s.feinted = false;
          }
          if (e.type === 'windupFeint') s.feinted = true;
          switch (l.goal) {
            case 'openSlash':
              if (e.type === 'strike' && e.attack === 'slash' && !e.skillId) {
                if (!e.blocked) {
                  if (done(s, t('tutorial.note.openSlash.1'))) return true;
                } else s.note = t('tutorial.note.openSlash.2');
              }
              break;
            case 'stab':
              if (e.type === 'strike' && e.attack === 'stab' && !e.blocked) {
                if (done(s, t('tutorial.note.stab.1'))) return true;
              } else if (e.type === 'strike' && e.attack === 'slash') s.note = t('tutorial.note.stab.2');
              break;
            case 'guardedSlash':
              if (e.type === 'strike' && e.attack === 'slash' && !e.skillId) {
                if (e.blocked) {
                  if (done(s, t('tutorial.note.guardedSlash.1'))) return true;
                } else s.note = t('tutorial.note.guardedSlash.2');
              }
              break;
            case 'block':
              if (e.type === 'blocked' || e.type === 'countered') {
                if (done(s, e.type === 'countered' ? t('tutorial.note.block.1') : t('tutorial.note.block.2'))) return true;
              } else if (e.type === 'monsterHit') s.note = t('tutorial.note.block.3');
              break;
            case 'counter':
              if (e.type === 'countered') {
                if (done(s, e.perfect ? t('tutorial.note.counter.1') : t('tutorial.note.counter.2'))) return true;
              } else if (e.type === 'counterMiss') s.note = e.reason === 'late' ? t('tutorial.note.counter.3') : t('tutorial.note.counter.4');else if (e.type === 'blocked') s.note = t('tutorial.note.counter.5');else if (e.type === 'monsterHit') s.note = t('tutorial.note.counter.6');
              break;
            case 'counterPerfect':
              if (e.type === 'countered' && e.perfect) {
                if (done(s, t('tutorial.note.counterPerfect.1'))) return true;
              } else if (e.type === 'countered') s.note = t('tutorial.note.counterPerfect.2');else if (e.type === 'counterMiss') s.note = e.reason === 'late' ? t('tutorial.note.counterPerfect.3') : t('tutorial.note.counterPerfect.4');else if (e.type === 'monsterHit' || e.type === 'blocked') s.note = t('tutorial.note.counterPerfect.5');
              break;
            case 'counterFeint':
              if (e.type === 'countered' && s.feinted) {
                if (done(s, t('tutorial.note.counterFeint.1'))) return true;
              } else if (e.type === 'counterMiss' && e.reason === 'feint') s.note = t('tutorial.note.counterFeint.2');else if (e.type === 'counterMiss') s.note = e.reason === 'late' ? t('tutorial.note.counterFeint.3') : t('tutorial.note.counterFeint.4');else if (e.type === 'monsterHit' || e.type === 'blocked') s.note = t('tutorial.note.counterFeint.5');
              break;
            case 'dodge':
              if (e.type === 'dodged') {
                if (done(s, t('tutorial.note.dodge.1'))) return true;
              } else if (e.type === 'monsterHit') {
                s.note = e.dodgeMiss === 'wrongSide' ? t('tutorial.note.dodge.2') : e.guardIgnored ? t('tutorial.note.dodge.3') : t('tutorial.note.dodge.4');
              }
              break;
            case 'dodgeWrong':
              if (e.type === 'monsterHit' && e.dodgeMiss === 'wrongSide') {
                if (done(s, t('tutorial.note.dodgeWrong.1'))) return true;
              } else if (e.type === 'dodged') s.note = t('tutorial.note.dodgeWrong.2');else if (e.type === 'monsterHit') s.note = t('tutorial.note.dodgeWrong.3');
              break;
            case 'perfectDodge':
              if (e.type === 'dodged' && e.perfect) {
                s.reeling = true;
                s.note = t('tutorial.note.perfectDodge.1');
              } else if (e.type === 'dodged') s.note = t('tutorial.note.perfectDodge.2');else if (e.type === 'strike' && s.reeling && !e.blocked) {
                s.reeling = false;
                if (done(s, t('tutorial.note.perfectDodge.3'))) return true;
              } else if (e.type === 'staggerEnd' && s.reeling) {
                s.reeling = false;
                s.note = t('tutorial.note.perfectDodge.4');
              } else if (e.type === 'monsterHit') s.note = e.dodgeMiss === 'wrongSide' ? t('tutorial.note.perfectDodge.5') : t('tutorial.note.perfectDodge.6');
              break;
            case 'counterWhite':
              if (e.type === 'countered' && e.kind === 'counterOnly') {
                if (done(s, t('tutorial.note.counterWhite.1'))) return true;
              } else if (e.type === 'guardBreak') s.note = t('tutorial.note.counterWhite.2');else if (e.type === 'counterMiss') s.note = t('tutorial.note.counterWhite.3');else if (e.type === 'monsterHit') s.note = t('tutorial.note.counterWhite.4');
              break;
            case 'defendRealSpeed':
              if (e.type === 'blocked' || e.type === 'countered' || e.type === 'dodged') {
                if (done(s, e.type === 'countered' ? t('tutorial.note.defendRealSpeed.1') : t('tutorial.note.defendRealSpeed.2'))) return true;
              } else if (e.type === 'monsterHit') s.note = t('tutorial.note.defendRealSpeed.3');
              break;
            case 'skill':
              {
                var combo = skillCombo(s.skillId);
                if (e.type === 'skillFired' && e.skillId === s.skillId) {
                  if (done(s, t('tutorial.note.skill.1'))) return true;
                } else if (e.type === 'strike' && !e.skillId) {
                  // A skill's inputs are one chain's strikes: after a stop longer than the chain keeps, start over.
                  var broke = s.lastStrikeAtMs != null && e.atMs - s.lastStrikeAtMs > PLAYER_TIMING.chainKeepMs;
                  if (broke && s.comboDone > 0) s.note = t('tutorial.note.skill.slow');
                  s.comboDone = matched(broke ? 0 : s.comboDone, e.input, combo);
                  s.lastStrikeAtMs = e.atMs;
                } else if (e.type === 'chainPause') {
                  s.comboDone = 0;
                  s.lastStrikeAtMs = null;
                } else if (e.type === 'refused' && e.reason === 'busy') s.note = t('tutorial.note.skill.2');else if (e.type === 'refused' && e.reason === 'resting') s.note = t('tutorial.note.skill.rest');else if (e.type === 'blockStart' || e.type === 'dodgeStart') s.comboDone = 0;
                break;
              }
          }
        }
        return false;
      }

      /** How many combo inputs are matched after `input`, given `had` matched before. */
      function matched(had, input, combo) {
        if (had < combo.length && combo[had] === input) return had + 1;
        return combo[0] === input ? 1 : 0;
      }

      /** Where the tutorial goes when it ends: the town (a new character's first time) or the home page (How to play). */

      function tutorialView(s, returnsTo) {
        if (returnsTo === void 0) {
          returnsTo = 'town';
        }
        var l = currentLesson(s);
        var n = TUTORIAL_LESSONS.length;
        if (!l) {
          return {
            progress: t('tutorial.progressDone'),
            text: t('tutorial.done.' + returnsTo + '.text'),
            note: '',
            target: null,
            combo: [],
            comboNext: 0,
            countLine: '',
            finished: true,
            finishButton: t('tutorial.done.' + returnsTo + '.button')
          };
        }
        var combo = skillCombo(s.skillId).map(function (i) {
          return ARROW[i];
        });
        var text = t('tutorial.lesson.' + l.goal, {
          combo: combo.join(' '),
          skill: skillName(s.skillId)
        });
        var left = l.need - s.count;
        return {
          progress: t('tutorial.progress', {
            n: s.index + 1,
            of: n
          }),
          text: text,
          note: s.note,
          target: l.target,
          combo: l.goal === 'skill' ? combo : [],
          comboNext: s.comboDone,
          countLine: l.need > 1 && left > 0 ? t('tutorial.more', {
            n: left
          }) : '',
          finished: false,
          finishButton: ''
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tutorial-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './monsters.ts', './skills.ts', './tutorial.ts', './i18n.ts', './hit.ts', './config.ts', './fight-page.ts', './gestures.ts', './dodge-buttons.ts', './tutorial-model.ts'], function (exports) {
  var _createClass, cclegacy, Color, Node, Layers, UITransform, Graphics, makeLabel, TRAINING_DUMMY_ID, SKILLS, TUTORIAL, t, inside, FIGHT_LAYOUT, FIGHT_INPUT, FightPage, dirVector, dodgeButtonRect, fightDodgeFrame, tutorialMarksShown, lessonFightOptions, isFinished, feedTutorial, tutorialView, newTutorial;
  return {
    setters: [function (module) {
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
      TRAINING_DUMMY_ID = module.TRAINING_DUMMY_ID;
    }, function (module) {
      SKILLS = module.SKILLS;
    }, function (module) {
      TUTORIAL = module.TUTORIAL;
    }, function (module) {
      t = module.t;
    }, function (module) {
      inside = module.inside;
    }, function (module) {
      FIGHT_LAYOUT = module.FIGHT_LAYOUT;
      FIGHT_INPUT = module.FIGHT_INPUT;
    }, function (module) {
      FightPage = module.FightPage;
    }, function (module) {
      dirVector = module.dirVector;
    }, function (module) {
      dodgeButtonRect = module.dodgeButtonRect;
      fightDodgeFrame = module.fightDodgeFrame;
    }, function (module) {
      tutorialMarksShown = module.tutorialMarksShown;
      lessonFightOptions = module.lessonFightOptions;
      isFinished = module.isFinished;
      feedTutorial = module.feedTutorial;
      tutorialView = module.tutorialView;
      newTutorial = module.newTutorial;
    }],
    execute: function () {
      cclegacy._RF.push({}, "264cexGG4dN17p/xbVD+Vei", "tutorial-page", undefined);
      /** Layout of what the tutorial draws over the fight (design pixels, centre origin). Agent's choices. */
      var TUTORIAL_LAYOUT = exports('TUTORIAL_LAYOUT', {
        skip: {
          x: 305,
          y: 548,
          w: 116,
          h: 48
        },
        progressY: 548,
        panel: {
          y: -312,
          w: 700,
          h: 112
        },
        textFont: 25,
        noteFont: 21,
        finishButton: {
          x: 0,
          y: -120,
          w: 480,
          h: 104
        },
        /** The small arrow beside a watched line (counter lessons): this far to the side of the line. */
        besideOffset: 46
      });
      var T = TUTORIAL_LAYOUT;
      var rgba = function rgba(r, g, b, a) {
        if (a === void 0) {
          a = 255;
        }
        return new Color(r, g, b, a);
      };
      var GOLD = rgba(255, 215, 70);
      var TutorialPage = exports('TutorialPage', /*#__PURE__*/function () {
        /** `returnsTo`: where done() goes (the town on a new character's first time, home from How to play); it picks
         * the end cover's words. */
        function TutorialPage(skillId, on, returnsTo) {
          var _this = this;
          if (returnsTo === void 0) {
            returnsTo = 'town';
          }
          this.fight = void 0;
          this.state = void 0;
          this.layer = void 0;
          this.g = void 0;
          this.progress = void 0;
          this.skipLabel = void 0;
          this.text = void 0;
          this.note = void 0;
          this.comboLabel = void 0;
          this.doneTitle = void 0;
          this.finishLabel = void 0;
          this.clockMs = 0;
          /** Real time until which the "done" note shows before the next lesson's fight starts. */
          this.nextAtMs = null;
          this.left = false;
          this.on = on;
          this.returnsTo = returnsTo;
          this.state = newTutorial(skillId);
          this.fight = new FightPage({
            monsterId: TRAINING_DUMMY_ID,
            title: t('tutorial.title'),
            fight: lessonFightOptions(this.state),
            onEnd: function onEnd() {
              if (!_this.left) _this.fight.restartWith(lessonFightOptions(_this.state));
            },
            onEvents: function onEvents(ev) {
              return _this.onEvents(ev);
            },
            claimTouch: function claimTouch(x, y) {
              return _this.claim(x, y);
            },
            hint: 'none',
            leave: {
              label: t('fight.pause.skipTutorial'),
              action: function action() {
                return _this.finish(true);
              }
            }
          });
        }

        /** Debug handles for browser checks: the lesson state and the fight page. */
        var _proto = TutorialPage.prototype;
        _proto.enter = function enter(root) {
          this.fight.enter(root);
          this.layer = new Node('tutorial');
          this.layer.layer = Layers.Enum.UI_2D;
          this.layer.addComponent(UITransform).setContentSize(FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
          root.addChild(this.layer);
          this.g = this.layer.addComponent(Graphics);
          this.skipLabel = makeLabel(this.layer, t('tutorial.skip'), 26, T.skip.x, T.skip.y, rgba(235, 235, 240));
          this.progress = makeLabel(this.layer, '', 22, 0, T.progressY, GOLD);
          this.text = makeLabel(this.layer, '', T.textFont, 0, T.panel.y + 14, rgba(245, 245, 250));
          this.note = makeLabel(this.layer, '', T.noteFont, 0, T.panel.y - 40, rgba(120, 220, 255));
          this.comboLabel = makeLabel(this.layer, '', 56, 0, FIGHT_LAYOUT.monsterY + FIGHT_LAYOUT.ringRadius + 70, GOLD);
          this.doneTitle = makeLabel(this.layer, '', 64, 0, 260, GOLD);
          this.finishLabel = makeLabel(this.layer, '', 34, T.finishButton.x, T.finishButton.y, rgba(235, 235, 240));
          // Debug handle for the browser build. Never read by game code.
          globalThis.karayaTutorial = this;
        };
        _proto.exit = function exit() {
          this.left = true;
          this.fight.exit();
          if (globalThis.karayaTutorial === this) globalThis.karayaTutorial = null;
        };
        _proto.update = function update(dt) {
          this.fight.update(dt);
          // While Tune, What's new or Pause is open the marks are hidden (they drew over the panel) and the lesson clock
          // waits, as the fight does.
          var shown = tutorialMarksShown(this.fight.openPanel);
          this.layer.active = shown;
          if (!shown) return;
          this.clockMs += dt * 1000;
          if (this.nextAtMs !== null && this.clockMs >= this.nextAtMs) {
            this.nextAtMs = null;
            this.state.note = ''; // the last lesson's "good" line goes with it
            this.fight.restartWith(lessonFightOptions(this.state));
          }
          this.draw();
        };
        _proto.onEvents = function onEvents(ev) {
          if (this.nextAtMs !== null || isFinished(this.state)) return;
          if (feedTutorial(this.state, ev)) {
            // The lesson is done: its "good" line shows a moment, then the next lesson's fight (the dummy's HP and
            // its strikes start over). After the last lesson the dummy stops striking.
            this.nextAtMs = this.clockMs + TUTORIAL.doneNoteMs;
          }
        }

        /** Touches on the tutorial's own buttons (Skip, and Finish at the end); the fight never sees them. */;
        _proto.claim = function claim(x, y) {
          if (inside(T.skip, x, y)) {
            this.finish(true);
            return true;
          }
          if (isFinished(this.state) && this.nextAtMs === null && inside(T.finishButton, x, y)) {
            this.finish(false);
            return true;
          }
          return isFinished(this.state) && this.nextAtMs === null; // the end screen takes every touch
        };

        _proto.finish = function finish(skipped) {
          if (this.left) return;
          this.left = true;
          this.on.done(skipped);
        }

        // ---------------- drawing ----------------
        ;

        _proto.draw = function draw() {
          var v = tutorialView(this.state, this.returnsTo);
          var showDone = v.finished && this.nextAtMs === null;
          // The cover hides the whole fight: no Tune, Pause, What's new or dodge button works under it (review 2).
          this.fight.setCovered(showDone);
          var g = this.g;
          g.clear();
          // Skip, top right (under the speed row), always.
          g.fillColor = rgba(45, 45, 58);
          g.strokeColor = rgba(150, 150, 170);
          g.lineWidth = 2;
          g.roundRect(T.skip.x - T.skip.w / 2, T.skip.y - T.skip.h / 2, T.skip.w, T.skip.h, 12);
          g.fill();
          g.stroke();
          this.skipLabel.node.active = !showDone;
          this.progress.string = showDone ? '' : v.progress + (v.countLine ? '  ·  ' + v.countLine : '');
          // The lesson panel, where the controls hint would be.
          if (!showDone) {
            g.fillColor = rgba(20, 18, 30, 215);
            g.strokeColor = GOLD;
            g.lineWidth = 3;
            g.roundRect(-T.panel.w / 2, T.panel.y - T.panel.h / 2, T.panel.w, T.panel.h, 14);
            g.fill();
            g.stroke();
          }
          this.text.string = showDone ? '' : v.text;
          this.note.string = showDone ? '' : v.note;
          this.comboLabel.string = v.combo.length ? v.combo.map(function (a, i) {
            return i === v.comboNext ? '[' + a + ']' : a;
          }).join('  ') : '';
          if (!showDone && this.nextAtMs === null && v.target) this.drawTarget(g, v.target, v.comboNext);
          this.doneTitle.string = showDone ? t('tutorial.done.title') : '';
          this.finishLabel.string = v.finishButton;
          if (showDone) {
            // The whole screen (bars, dodge buttons and the bottom row included), nearly opaque.
            g.fillColor = rgba(10, 10, 16, 245);
            g.rect(-FIGHT_LAYOUT.halfW, -FIGHT_LAYOUT.halfH, FIGHT_LAYOUT.halfW * 2, FIGHT_LAYOUT.halfH * 2);
            g.fill();
            g.fillColor = rgba(50, 50, 66);
            g.strokeColor = GOLD;
            g.lineWidth = 5;
            var b = T.finishButton;
            g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, 14);
            g.fill();
            g.stroke();
            this.text.string = v.text;
            this.text.node.setPosition(0, 120, 0);
          } else {
            this.text.node.setPosition(0, T.panel.y + 14, 0);
          }
        }

        /** A pulsing gold mark where the player should act. */;
        _proto.drawTarget = function drawTarget(g, t, comboNext) {
          var pulse = 0.5 + 0.5 * Math.sin(this.clockMs / 180);
          var a = Math.round(120 + 135 * pulse);
          g.strokeColor = rgba(255, 215, 70, a);
          g.fillColor = rgba(255, 215, 70, Math.round(40 + 50 * pulse));
          var cx = FIGHT_LAYOUT.monsterX,
            cy = FIGHT_LAYOUT.monsterY;
          if (t.kind === 'swipe' || t.kind === 'combo') {
            var dir = t.kind === 'swipe' ? t.dir : this.comboDir(comboNext);
            if (dir && t.kind === 'swipe' && t.beside) this.besideArrow(g, dir, cx, cy);else if (dir) this.arrow(g, dir, cx, cy);else {
              g.lineWidth = 6;
              g.circle(cx, cy, 70 + 12 * pulse);
              g.stroke();
            } // a stab (●) is next
          } else if (t.kind === 'hold') {
            // The side to hold: the attack's side while it winds up, else the side the lesson's strike comes from.
            var w = this.fight.state.monster.windup;
            var _dir = w ? w.dir : t.dir;
            var v = dirVector(_dir);
            var r = 48 + 10 * pulse;
            g.lineWidth = 6;
            g.circle(cx + v.x * FIGHT_LAYOUT.ringRadius, cy + v.y * FIGHT_LAYOUT.ringRadius, r);
            g.fill();
            g.stroke();
          } else if (t.kind === 'centre') {
            g.lineWidth = 6;
            g.circle(cx, cy, 70 + 12 * pulse);
            g.stroke();
            g.circle(cx, cy, 22);
            g.fill();
          } else if (t.kind === 'dodgeButton') {
            // A pulsing gold frame around that corner's dodge button, and an arrow above it pointing the dodge's way.
            var _r = dodgeButtonRect(t.side, fightDodgeFrame());
            var grow = 6 + 6 * pulse;
            g.lineWidth = 6;
            g.roundRect(_r.x - _r.w / 2 - grow, _r.y - _r.h / 2 - grow, _r.w + 2 * grow, _r.h + 2 * grow, 22);
            g.stroke();
            var sx = t.side === 'left' ? -1 : 1,
              y = _r.y + _r.h / 2 + 46,
              d = 30;
            g.moveTo(_r.x - sx * d, y);
            g.lineTo(_r.x + sx * d, y);
            g.moveTo(_r.x + sx * d, y);
            g.lineTo(_r.x + sx * (d - 14), y + 14);
            g.moveTo(_r.x + sx * d, y);
            g.lineTo(_r.x + sx * (d - 14), y - 14);
            g.stroke();
          } else if (t.kind === 'edges') {
            var _w = FIGHT_INPUT.edgeWidth;
            var y0 = FIGHT_LAYOUT.statusY + 30,
              h = 900;
            g.rect(-FIGHT_LAYOUT.halfW, y0, _w, h);
            g.fill();
            g.rect(FIGHT_LAYOUT.halfW - _w, y0, _w, h);
            g.fill();
            // A double arrow in each strip: start the flick there and move sideways fast.
            g.lineWidth = 6;
            for (var _i = 0, _arr = [-1, 1]; _i < _arr.length; _i++) {
              var _sx = _arr[_i];
              var x = _sx * (FIGHT_LAYOUT.halfW - _w / 2),
                _y = FIGHT_LAYOUT.monsterY - 120,
                _d = 34;
              g.moveTo(x - _d, _y);
              g.lineTo(x + _d, _y);
              g.moveTo(x - _d, _y);
              g.lineTo(x - _d + 14, _y + 14);
              g.moveTo(x - _d, _y);
              g.lineTo(x - _d + 14, _y - 14);
              g.moveTo(x + _d, _y);
              g.lineTo(x + _d - 14, _y + 14);
              g.moveTo(x + _d, _y);
              g.lineTo(x + _d - 14, _y - 14);
              g.stroke();
            }
          }
        }

        /** The side of the combo's next input (its skill's inputs come from the core's skill data). */;
        _proto.comboDir = function comboDir(next) {
          var _this2 = this;
          var k = SKILLS.find(function (x) {
            return x.id === _this2.state.skillId;
          });
          var input = k ? k.combo[next] : undefined;
          return input && input !== 'C' ? input : null;
        }

        /**
         * A thin arrow beside the line (offset to one side, on its outer part), pointing the swipe's way: the line itself
         * stays clear so the player can watch it light up and turn gold.
         */;
        _proto.besideArrow = function besideArrow(g, dir, cx, cy) {
          var v = dirVector(dir);
          var px = -v.y,
            py = v.x; // the side the arrow sits on
          var off = TUTORIAL_LAYOUT.besideOffset;
          var from = FIGHT_LAYOUT.ringRadius * 0.45,
            to = FIGHT_LAYOUT.ringRadius * 0.9;
          var x1 = cx + v.x * from + px * off,
            y1 = cy + v.y * from + py * off;
          var x2 = cx + v.x * to + px * off,
            y2 = cy + v.y * to + py * off;
          g.lineWidth = 5;
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          var hx = -v.x,
            hy = -v.y;
          g.moveTo(x2, y2);
          g.lineTo(x2 + (hx + px * 0.7) * 20, y2 + (hy + py * 0.7) * 20);
          g.moveTo(x2, y2);
          g.lineTo(x2 + (hx - px * 0.7) * 20, y2 + (hy - py * 0.7) * 20);
          g.stroke();
        }

        /** An arrow along a line, from near the centre out to the line's end: "swipe this way". */;
        _proto.arrow = function arrow(g, dir, cx, cy) {
          var v = dirVector(dir);
          var from = 50,
            to = FIGHT_LAYOUT.ringRadius;
          var x1 = cx + v.x * from,
            y1 = cy + v.y * from,
            x2 = cx + v.x * to,
            y2 = cy + v.y * to;
          g.lineWidth = 10;
          g.moveTo(x1, y1);
          g.lineTo(x2, y2);
          // the head
          var hx = -v.x,
            hy = -v.y,
            px = -v.y,
            py = v.x;
          g.moveTo(x2, y2);
          g.lineTo(x2 + (hx + px * 0.7) * 34, y2 + (hy + py * 0.7) * 34);
          g.moveTo(x2, y2);
          g.lineTo(x2 + (hx - px * 0.7) * 34, y2 + (hy - py * 0.7) * 34);
          g.stroke();
        };
        _createClass(TutorialPage, [{
          key: "lesson",
          get: function get() {
            return this.state;
          }
        }, {
          key: "fightPage",
          get: function get() {
            return this.fight;
          }
        }]);
        return TutorialPage;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tutorial-seen.ts", ['cc', './storage.ts'], function (exports) {
  var cclegacy, storage;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      storage = module;
    }],
    execute: function () {
      exports({
        markTutorialSeen: markTutorialSeen,
        tutorialSeen: tutorialSeen
      });
      cclegacy._RF.push({}, "78604YfgxhH9qAyylcmH/ul", "tutorial-seen", undefined);
      var TUTORIAL_KEY = exports('TUTORIAL_KEY', 'karaya.tutorial.seen');
      function tutorialSeen(store) {
        if (store === void 0) {
          store = storage;
        }
        return store.get(TUTORIAL_KEY) === '1';
      }

      /** False if the device did not keep it (the game then still remembers it until the page is closed). */
      function markTutorialSeen(store) {
        if (store === void 0) {
          store = storage;
        }
        return store.set(TUTORIAL_KEY, '1') !== false;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/tutorial.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      cclegacy._RF.push({}, "146969sInFBK60r/PzeXv46", "tutorial", undefined); // The tutorial for a first-time player (pages/tutorial): a practice duel against the training dummy that
      // teaches one thing per lesson and waits until the player has done it. Texts, how often each lesson must be
      // done, what the dummy does, and how slow it is. Everything here is an agent's choice (games/karaya/docs/
      // guesses.md, section 十二) until Eric changes it. The rules that judge a lesson are in
      // pages/tutorial/tutorial-model.ts.
      /** What a lesson waits for. */
      // the three-input combo of the first skill
      /** Where the page points: a line (swipe along it), the side to hold, the centre, the screen edges, the combo. */
      var TUTORIAL = exports('TUTORIAL', {
        /** Slow lessons: hold and strike x windupScale (the 0.7 s level-1 hold becomes 1.4 s), the level-1 gap this
         * long, the perfect dodge window this long (the real one is 120 ms). */
        slow: {
          windupScale: 2,
          gapLv1Ms: 2500,
          perfectDodgeWindowMs: 300
        },
        /** The "Good!" line after a lesson is done, in real ms, before the next lesson's fight starts. */
        doneNoteMs: 1200
      });
      var TUTORIAL_LESSONS = exports('TUTORIAL_LESSONS', [{
        goal: 'openSlash',
        need: 2,
        script: [],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'E'
        }
      }, {
        goal: 'stab',
        need: 1,
        script: [],
        slow: true,
        target: {
          kind: 'centre'
        }
      }, {
        goal: 'guardedSlash',
        need: 1,
        script: [],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'N'
        }
      }, {
        goal: 'block',
        need: 1,
        script: [{
          attackId: 'swing',
          dir: 'W'
        }],
        slow: true,
        target: {
          kind: 'hold',
          dir: 'W'
        }
      }, {
        goal: 'counter',
        need: 2,
        script: [{
          attackId: 'swing',
          dir: 'E'
        }],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'E',
          beside: true
        }
      }, {
        goal: 'counterPerfect',
        need: 1,
        script: [{
          attackId: 'swing',
          dir: 'S'
        }],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'S',
          beside: true
        }
      }, {
        goal: 'counterFeint',
        need: 1,
        script: [{
          attackId: 'feint',
          dir: 'W'
        }],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'E',
          beside: true
        }
      }, {
        goal: 'dodge',
        need: 1,
        script: [{
          attackId: 'purple',
          dir: 'E'
        }],
        slow: true,
        target: {
          kind: 'dodgeButton',
          side: 'left'
        }
      }, {
        goal: 'dodgeWrong',
        need: 1,
        script: [{
          attackId: 'purple',
          dir: 'E'
        }],
        slow: true,
        target: {
          kind: 'dodgeButton',
          side: 'right'
        }
      }, {
        goal: 'perfectDodge',
        need: 1,
        script: [{
          attackId: 'swing',
          dir: 'W'
        }],
        slow: true,
        target: {
          kind: 'dodgeButton',
          side: 'right'
        }
      }, {
        goal: 'counterWhite',
        need: 1,
        script: [{
          attackId: 'white',
          dir: 'NE'
        }],
        slow: true,
        target: {
          kind: 'swipe',
          dir: 'NE',
          beside: true
        }
      }, {
        goal: 'defendRealSpeed',
        need: 1,
        script: [{
          attackId: 'swing',
          dir: 'SW'
        }],
        slow: false,
        target: {
          kind: 'swipe',
          dir: 'SW',
          beside: true
        }
      }, {
        goal: 'skill',
        need: 1,
        script: [],
        slow: true,
        target: {
          kind: 'combo'
        }
      }]);

      // The "Training done" cover's words depend on where the tutorial goes back to: the town (a new character's first
      // time) or the home page (How to play); review 2: it said "To the Abyss" in both. They are the texts
      // tutorial.done.title and tutorial.done.<town|home>.text / .button (core/data/text-en.ts, text-zh.ts).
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
       * How a monster attack may be answered. 'normal': block, counter or dodge. 'unblockable' (purple): a dodge or a
       * counter (a held block does nothing). 'counterOnly' (white): only a counter in its hold stops it (a plain
       * block is broken, a dodge does not get far enough).
       */
      /** A dodge to one side: the player steps to the screen's left or right. */
      /**
       * Which dodge beats an attack as it comes (Eric, R-20261208-2120, as told to him on 12-08): 'left' / 'right' =
       * only a dodge to that side (a swing from the screen's right is dodged to the left), 'both' = either side
       * (an overhead chop, a straight thrust, a low strike), 'none' = no dodge at all (a wide sweep; block or counter
       * it). A counter-only attack is always 'none' (a dodge does not get far enough).
       */
      /**
       * How an attack's dodge class is set in the data: 'byDir' (the default) = from the side it strikes from
       * (data/combat.ts DODGE.byDir), 'sweep' = a wide sweep that cannot be dodged, or a fixed class.
       */
      /**
       * One monster attack. Timing (Eric, 2026-12-08): the monster holds the pose (the tell) for the hold time,
       * then strikes (the strike time); the hit lands at the end of the strike. The hold is its level's hold
       * (data/combat.ts MONSTER_TIMING, the tuning's level-1 value) and the strike the tuning's, x this attack's
       * scales. During the hold a slash along the attack's side counters it (Eric, R-20261208-2216).
       */
      /** One scripted monster attack (createFight `script`, used by the tutorial): which attack, from which side. */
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
      /** 'recovering': a dodge in its recovery after the last dodge (player.dodgeReadyAtMs). */
      /** busy = inside the chain's gap ("Too fast"); resting = in the pause after a chain or a skill. */
      /** Why the monster is staggered: a counter, a skill's stun, a perfect dodge. */
      /** Why a slash during a wind-up did not counter it: the pose was a feint's first (fake) side, the slash went
       * along another line than the attack's, the hold was over (the strike had started), or an earlier strike during
       * this wind-up had used up its one try. */
      /** Why a dodge that was on did not avoid a hit: the wrong side, or an attack no dodge beats (sweep, counter-only). */
      /** One recorded step, for replays: what step() was called with. */
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/ui-page.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './hit.ts', './upright-cover.ts', './whats-new.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, Color, Node, Layers, UITransform, input, Input, Graphics, HorizontalTextAlignment, DESIGN_W, DESIGN_H, makeLabel, hitIndex, uprightShown, WhatsNew;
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
      uprightShown = module.uprightShown;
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
        }

        /** Centred text of one or more lines whose top is at `top`; returns the top for the next block, `gap` below. */;
        _proto.block = function block(text, size, top, color, gap) {
          var lines = text.split('\n').length;
          var lh = Math.round(size * 1.25);
          this.label(text, size, 0, top - lines * lh / 2, color);
          return top - lines * lh - gap;
        }

        /** Like block, but left-aligned at x. */;
        _proto.leftBlock = function leftBlock(text, size, x, top, color, gap) {
          var lines = text.split('\n').length;
          var lh = Math.round(size * 1.25);
          this.leftLabel(text, size, x, top - lines * lh / 2, color);
          return top - lines * lh - gap;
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
          if (uprightShown()) return; // the phone is sideways: the cover takes the touch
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

System.register("chunks:///_virtual/upright-cover.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './i18n.ts', './upright.ts'], function (exports) {
  var _createClass, cclegacy, Node, Layers, UITransform, Graphics, Color, Label, HorizontalTextAlignment, t, UPRIGHT, isSidewaysPhone;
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
      Label = module.Label;
      HorizontalTextAlignment = module.HorizontalTextAlignment;
    }, function (module) {
      t = module.t;
    }, function (module) {
      UPRIGHT = module.UPRIGHT;
      isSidewaysPhone = module.isSidewaysPhone;
    }],
    execute: function () {
      exports('uprightShown', uprightShown);
      cclegacy._RF.push({}, "bde8fR7hlZIGowqCWuq5/OL", "upright-cover", undefined);
      var UprightCover = /*#__PURE__*/function () {
        function UprightCover() {
          this.node = null;
          this.label = null;
        }
        var _proto = UprightCover.prototype;
        /** Build once, after (above) the page root, so it covers every page. */
        _proto.build = function build(parent, halfW, halfH) {
          var n = new Node('upright-cover');
          n.layer = Layers.Enum.UI_2D;
          n.addComponent(UITransform).setContentSize(halfW * 2, halfH * 2);
          parent.addChild(n);
          var g = n.addComponent(Graphics);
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
          var ln = new Node('upright-text');
          ln.layer = Layers.Enum.UI_2D;
          ln.addComponent(UITransform);
          var l = ln.addComponent(Label);
          l.string = t('upright.text');
          l.fontSize = UPRIGHT.font;
          l.lineHeight = Math.round(UPRIGHT.font * 1.25);
          l.horizontalAlign = HorizontalTextAlignment.CENTER;
          l.color = new Color(235, 235, 240);
          ln.setPosition(0, -60, 0);
          n.addChild(ln);
          n.active = false;
          this.node = n;
          this.label = l;
        }

        /** Shows or hides the cover for the window's current size; true while it shows. */;
        _proto.update = function update() {
          var w = globalThis.innerWidth,
            h = globalThis.innerHeight;
          var on = isSidewaysPhone(typeof w === 'number' ? w : 0, typeof h === 'number' ? h : 0);
          var n = this.node;
          if (n && n.active !== on) {
            n.active = on;
            if (on && this.label) this.label.string = t('upright.text'); // in the language chosen since it was built
            if (on && n.parent) n.setSiblingIndex(n.parent.children.length - 1);
          }
          return on;
        };
        _createClass(UprightCover, [{
          key: "isShown",
          get: function get() {
            return !!this.node && this.node.active;
          }
        }]);
        return UprightCover;
      }();
      /** The one cover (built and updated by boot.ts). */
      var uprightCover = exports('uprightCover', new UprightCover());

      /** True while the "Turn your phone upright" cover shows: pages pause and ignore touches. */
      function uprightShown() {
        return uprightCover.isShown;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/upright.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports('isSidewaysPhone', isSidewaysPhone);
      cclegacy._RF.push({}, "6a132ZDrttDVJgVqNHtigcw", "upright", undefined);
      // When a phone is held sideways, without the engine: the size check behind the "Turn your phone upright" cover
      // (upright-cover.ts), tested in node (games/karaya/tests/frame.test.ts). See
      // games/karaya/docs/components/town/USE.md ("Menu pages").

      /**
       * "Turn your phone upright" cover (review 1: sideways the panels' text was tiny). A landscape window smaller
       * than this (CSS pixels) counts as a phone; phones are at most ~950 x 440 sideways, desktop windows larger.
       * Agent's choice.
       */
      var UPRIGHT = exports('UPRIGHT', {
        maxPhoneHeight: 500,
        maxPhoneWidth: 1000,
        /** The words: text upright.text (core/i18n.ts). */
        font: 96
      });

      /**
       * True for a phone held sideways: a landscape window (CSS pixels) that is small. A desktop-sized window is
       * never covered, nor is a window whose size is unknown (WeChat locks the game to portrait anyway).
       */
      function isSidewaysPhone(width, height) {
        if (!(width > 0) || !(height > 0)) return false;
        return width > height && height < UPRIGHT.maxPhoneHeight && width < UPRIGHT.maxPhoneWidth;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/whats-new-text.ts", ['cc', './changes.ts', './i18n.ts'], function (exports) {
  var cclegacy, CHANGES, t, language;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      CHANGES = module.CHANGES;
    }, function (module) {
      t = module.t;
      language = module.language;
    }],
    execute: function () {
      exports({
        currentBuild: currentBuild,
        entryHeader: entryHeader,
        entryText: entryText,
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
        return b ? t('whatsnew.stamp', {
          n: b.build,
          date: shortDate(b.date)
        }) : t('whatsnew.stampNone');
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
        return t('whatsnew.entryHeader', {
          n: e.build,
          date: shortDate(e.date)
        });
      }

      /** The entry's text in the game's language (changes.ts keeps both: `text` English, `zh` Chinese). */
      function entryText(e) {
        return language() === 'zh' && e.zh ? e.zh : e.text;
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

System.register("chunks:///_virtual/whats-new.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './boot.ts', './i18n.ts', './hit.ts', './whats-new-text.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, Color, HorizontalTextAlignment, Label, UITransform, Node, Layers, Graphics, makeLabel, t, language, wrapText, WHATS_NEW_LAYOUT, pageEntries, stampText, recentChanges, entryHeader, entryText;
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
      t = module.t;
      language = module.language;
    }, function (module) {
      wrapText = module.wrapText;
    }, function (module) {
      WHATS_NEW_LAYOUT = module.WHATS_NEW_LAYOUT;
      pageEntries = module.pageEntries;
      stampText = module.stampText;
      recentChanges = module.recentChanges;
      entryHeader = module.entryHeader;
      entryText = module.entryText;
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
          makeLabel(row, t('whatsnew.button'), WHATS_NEW_LAYOUT.buttonFont, WHATS_NEW_LAYOUT.buttonX, WHATS_NEW_LAYOUT.rowY, C_TEXT);
          this.drawButton();
          this.panel = this.addNode(parent, 'whats-new-panel');
          this.g = this.panel.addComponent(Graphics);
          makeLabel(this.panel, t('whatsnew.title'), 34, 0, WHATS_NEW_LAYOUT.titleY, C_GOLD);
          this.pageLabel = makeLabel(this.panel, '', 20, 0, WHATS_NEW_LAYOUT.titleY - 36, C_DIM);
          for (var _iterator = _createForOfIteratorHelperLoose(recentChanges()), _step; !(_step = _iterator()).done;) {
            var e = _step.value;
            this.headers.push(this.wrapped(entryHeader(e), C_GOLD));
            // Chinese is broken into lines here (hit.ts rules: never before a closing mark); the engine's own wrap
            // started lines with "；" or split a quote from its word.
            var body = language() === 'zh' ? wrapText(entryText(e), Math.floor(WHATS_NEW_LAYOUT.textW / (WHATS_NEW_LAYOUT.textFont * 0.55)) - 2) : entryText(e);
            this.bodies.push(this.wrapped(body, C_TEXT));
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
          this.pageLabel.string = pages.length > 1 ? t('whatsnew.pageOf', {
            n: this.pageIndex + 1,
            of: pages.length
          }) : t('whatsnew.newestFirst');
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
            newer: t('whatsnew.newer'),
            older: t('whatsnew.older'),
            close: t('common.close')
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