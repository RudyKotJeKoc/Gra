# Analiza Spójności Gry "SYMULATOR ASYMETRII: Procedura 2026"

## Podsumowanie

Gra jest tekstową przygodą edukacyjną, w której gracz wciela się w postać Matki próbującej przejąć kontrolę nad majątkiem Ojca. Gra składa się z 15 poziomów (scenariusze narracyjne i quizy).

---

## 1. SPÓJNOŚĆ NARRACYJNA ✅

### Mocne strony:
- **Konsekwentna perspektywa** - Cała gra jest prowadzona z punktu widzenia Matki
- **Spójna chronologia** - Wydarzenia uporządkowane logicznie:
  - 2017: Darowizna gospodarstwa od Ojca dla Syna
  - Marzec 2021: Wizyta u prawnika (udokumentowana w kalendarzu)
  - Lipiec-Sierpień 2021: Eskalacja konfliktu, Niebieska Karta
  - 2026: Finał sprawy
- **Spójne wartości finansowe** w całej grze:
  - Gospodarstwo: 210 000 zł
  - Służebność mieszkania: 72 000 zł
  - Pełnomocnictwo notarialne: 26 zł

### Monologi wewnętrzne:
Logiczny rozwój postawy Matki:
- Poziom 2-4: Budowanie poczucia krzywdy i uprawnienia
- Poziom 5-8: Planowanie strategiczne
- Poziom 9-12: Eskalacja działań prawnych
- Poziom 13-15: Triumfalizm i finalizacja planu

---

## 2. ZNALEZIONE BŁĘDY W KODZIE 🐛

### BUG 1: Duplikacja monologów wewnętrznych (WYSOKI PRIORYTET)

**Problem:** Poziomy 3, 5 i 7 mają monologi zarówno wbudowane w HTML scenariusza (`<div class="inner-monologue">`), jak i w obiekcie `monologues`. Funkcja `loadLevel()` (linia 906-909) dodaje monolog z `monologues[currentLevel]` na początku, powodując **podwójne wyświetlenie tego samego tekstu**.

**Dotknięte poziomy:**
| Poziom | Monolog w HTML (linia) | Monolog w obiekcie (linia) |
|--------|------------------------|---------------------------|
| 3 | 618-620 | 559 |
| 5 | 656-658 | 561 |
| 7 | 693-695 | 563 |

**Rozwiązanie:** Usunąć duplikaty z obiektu `monologues` LUB z HTML scenariuszy.

---

### BUG 2: Statystyki mogą być ujemne (ŚREDNI PRIORYTET)

**Problem:** Brak walidacji w funkcji `makeChoice()` - statystyka `control` może spaść poniżej 0%.

**Obliczenia:**
- Start: 100% kontroli
- Każdy poziom: -8 do -15% kontroli
- Po 15 poziomach: minimum -80% kontroli (przy samych "złych" wyborach)

**Rozwiązanie:** Dodać `Math.max(0, gameState.control)` przy aktualizacji statystyk.

---

### BUG 3: Reset poziomu nie przywraca statystyk (NISKI PRIORYTET)

**Problem:** Funkcja `resetLevel()` (linia 1044-1047) tylko przeładowuje UI, ale nie cofa zmian statystyk. Gracz traci punkty nawet przy ponownej próbie tego samego pytania.

```javascript
function resetLevel() {
    playBeep();
    loadLevel(); // Brak przywrócenia poprzednich statystyk
}
```

**Rozwiązanie:** Zapisywać stan przed wyborem i przywracać przy resecie, lub usunąć opcję ponownej próby.

---

## 3. SPÓJNOŚĆ QUIZÓW ✅

Wszystkie quizy mają spójne odpowiedzi z narracją gry:

| Poz. | Tytuł | Poprawna | Weryfikacja |
|------|-------|----------|-------------|
| 2 | Cena pełnomocnictwa | B: 26 zł | ✅ Spójne z intro |
| 4 | Zagadka elektryczna | C: Rozbieżność zeznań | ✅ Logiczne |
| 6 | Nocna zmiana w kalendarzu | B: Selektywna dokumentacja | ✅ Spójne z narracją |
| 8 | Kalendarz strategiczny | B: 29 marca 2021 | ✅ Potwierdzone w monologach |
| 10 | Paradoks czasowy Ojca | B: Zmienny stan dla różnych celów | ✅ Kluczowy motyw gry |
| 11 | Kto to powiedział (Hiena) | B: Adwokat Syna | ✅ Spójne |
| 13 | Zagadka służebności | B: Błąd prawny sądu | ✅ Wyjaśnione poprawnie |
| 14 | Szczerość na komendzie | B: Cel Niebieskiej Karty | ✅ "Dymiący pistolet" |

---

## 4. LOGIKA MECHANIKI GRY ✅

### System postępu:
- 15 poziomów × 6.67% = 100.05% (zaokrąglane do 100%)
- Tylko odpowiedź C (scenariusze) lub poprawna (quizy) daje postęp
- Matematycznie poprawne

### Profile końcowe:
| Zakres | Profil | Osiągalność |
|--------|--------|-------------|
| 0-30% | Nieudana próba | 0-4 sukcesów |
| 31-60% | Eskalacja bez rezultatu | 5-9 sukcesów |
| 61-90% | Blisko przejęcia | 10-13 sukcesów |
| 91-100% | Bezwzględna władza | 14-15 sukcesów |

Zakresy są spójne z możliwymi wynikami (używane jest `Math.round()`).

### System statystyk:
| Wybór | Kontrola | Władza | Postęp |
|-------|----------|--------|--------|
| A (rozsądny) | -15% | +10% | -5% |
| B (bierny) | -8% | +5% | 0% |
| C (agresywny) | -12% | +25% | +6.67% |
| Quiz poprawny | -8% | +15% | +6.67% |
| Quiz błędny | -12% | +5% | 0% |

---

## 5. DROBNE UWAGI

### Pozytywne:
1. Jednorodny styl wizualny (CSS spójny)
2. Responsywny design
3. Dźwięk feedback (Web Audio API)
4. Jasne instrukcje dla gracza

### Do rozważenia:
1. Poziom 4 ma 4 opcje (A-D), reszta ma 3 - niespójność UI
2. Brak możliwości cofnięcia się do poprzednich poziomów
3. Brak zapisu postępu gry (Local Storage)

---

## Podsumowanie

| Aspekt | Ocena |
|--------|-------|
| Spójność narracyjna | ✅ Bardzo dobra |
| Spójność quizów | ✅ Bardzo dobra |
| Mechanika gry | ✅ Poprawna |
| Kod JavaScript | ⚠️ 3 bugi do naprawy |
| UX/UI | ✅ Dobra |

**Ogólna ocena:** Gra jest spójna fabularnie i logicznie. Wymaga naprawy 3 bugów technicznych, z których najważniejszy to duplikacja monologów.

---

*Raport wygenerowany: 2026-02-01*
