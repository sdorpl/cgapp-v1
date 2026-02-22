# Tworzenie Nowych Stylów (Wariantów) dla Belek (Lower Thirds)

Ten dokument opisuje proces dodawania nowych wyglądów (stylów/wariantów) dla grafik typu Lower Third w aplikacji. Grafiki te są renderowane na elemencie HTML5 Canvas, co zapewnia wysoką wydajność i płynność animacji.

## Przegląd Procesu

Aby dodać nowy styl, musisz wykonać dwa główne kroki:
1.  **Zdefiniować nowy typ wariantu** w pliku definicji typów.
2.  **Zaimplementować logikę rysowania** w komponencie renderującym.

## Szczegółowa Instrukcja

### Krok 1: Dodanie nazwy wariantu do typów

Otwórz plik `src/types/GraphicTypes.ts`. Znajdź interfejs `LowerThirdGraphic` i dopisz nazwę swojego nowego stylu do pola `variant`.

**Przykład:**
Chcemy dodać styl o nazwie `'nowy_styl'`.

```typescript
// src/types/GraphicTypes.ts

export interface LowerThirdGraphic extends GraphicBase {
    type: 'LOWER_THIRD';
    title: string;
    subtitle: string;
    // Dopisz 'nowy_styl' do listy wariantów:
    variant?: 'standard' | 'modern' | 'breaking' | 'republic' | 'nowy_styl'; 
    // ... reszta pól
}
```

### Krok 2: Implementacja wyglądu (renderowania)

Główna logika rysowania znajduje się w pliku `src/components/Graphics/ModernCanvasGraphic.tsx`. Funkcja `animate` odpowiada za rysowanie każdej klatki animacji.

1.  Otwórz `src/components/Graphics/ModernCanvasGraphic.tsx`.
2.  Znajdź funkcję `animate`.
3.  Zlokalizuj sekcję, w której sprawdzane są warianty (szukaj instrukcji `if (ltGraphic?.variant === ...)`).
4.  Dodaj nowy blok `else if` dla swojego wariantu.

**Struktura kodu:**

```typescript
// src/components/Graphics/ModernCanvasGraphic.tsx

// ... wewnątrz funkcji animate() ...

if (ltGraphic?.variant === 'republic') {
    // ... kod dla stylu republic ...
} else if (ltGraphic?.variant === 'nowy_styl') {
    // === TU WPISZ SWÓJ KOD ===
    
    // Zmienne pomocnicze:
    // ctx - kontekst Canvas 2D (do rysowania)
    // config.title - tytuł
    // config.subtitle - podtytuł
    // progress - postęp animacji (0.0 do 1.0)
    // state - stan animacji ('IN', 'STAY', 'OUT')
    // x, y - współrzędne położenia belki
    
    // 1. Obliczanie animacji (np. szerokości)
    const ease = (state === 'OUT') ? easeInExpo(progress) : easeOutExpo(progress);
    const elementWidth = 1000 * ease; // Np. belka ma max 1000px

    if (elementWidth > 1) {
        // 2. Rysowanie tła
        ctx.fillStyle = "#FF0000"; // Czerwone tło
        ctx.fillRect(x, y, elementWidth, 100); // Rysuj prostokąt

        // 3. Rysowanie tekstu (tylko gdy postęp jest wystarczający)
        if (progress > 0.5) {
            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 40px Arial";
            ctx.textAlign = "left";
            ctx.fillText(config.title, x + 20, y + 60);
        }
    }

} else if (ltGraphic?.variant === 'custom') {
    // ...
}
```

### Wskazówki do tworzenia stylów

*   **Animacje:** Używaj zmiennej `progress` (wartość od 0 do 1) oraz funkcji easingowych (np. `easeOutExpo`), aby animować właściwości takie jak szerokość, przezroczystość (`ctx.globalAlpha`) czy pozycję.
*   **Optymalizacja:** Canvas jest czyszczony w każdej klatce (`ctx.clearRect`). Musisz narysować wszystko od nowa w każdej klatce.
*   **Tekst:** Używaj funkcji pomocniczej `drawSqueezedText`, jeśli chcesz, aby tekst automatycznie zwężał się, gdy jest zbyt długi.
*   **Kolory:** Możesz używać kolorów HEX, RGBA lub gradientów.
*   **Pozycjonowanie:** Wszystkie współrzędne są relatywne do canvasu 1920x1080. Zmienne `x` i `y` określają punkt bazowy belki (zazwyczaj dolny lewy lub zdefiniowany w layout).

### Przykład prostego paska

```typescript
} else if (ltGraphic?.variant === 'prosty_pasek') {
    const height = 80;
    const width = 1200;
    
    // Animacja wysuwania się od lewej
    const currentWidth = width * ((state === 'OUT') ? easeInExpo(progress) : easeOutExpo(progress));

    // Cień
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 10;

    // Tło
    ctx.fillStyle = "#0000FF"; // Niebieski
    ctx.fillRect(x, y, currentWidth, height);
    
    // Reset cienia dla tekstu
    ctx.shadowColor = "transparent";

    // Tekst (pojawia się z opóźnieniem)
    if (progress > 0.4) {
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 40px Roboto";
        ctx.fillText(config.title, x + 20, y + 55);
    }
}
```
