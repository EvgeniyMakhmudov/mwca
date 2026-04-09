# Textures

Базовая структура текстур в проекте:

```text
/src/assets/textures
  /collectors
    /bin_small
      bin_small_basecolor_512.png
      bin_small_roughness_512.png
      bin_small_metalness_512.png
      bin_small_normal_512.png
    /bin_medium
      bin_medium_basecolor_512.png
      bin_medium_roughness_512.png
      bin_medium_metalness_512.png
      bin_medium_normal_512.png
    /tank_large
      tank_large_side_basecolor_512.png
      tank_large_side_roughness_512.png
      tank_large_side_metalness_512.png
      tank_large_side_normal_512.png
      tank_large_lid_basecolor_512.png
      tank_large_lid_roughness_512.png
      tank_large_lid_metalness_512.png
      tank_large_lid_normal_512.png
  /trash
    /paper
      paper_basecolor_512.png
    /plastic_bottle
      plastic_bottle_basecolor_512.png
    /banana
      banana_basecolor_512.png
    /cigarette_pack
      cigarette_pack_basecolor_512.png
    /box
      box_basecolor_512.png
    /bulk
      bulk_basecolor_512.png
  /buildings
    /single_house
      single_house_wall_basecolor_512.png
    /townhouse
      townhouse_wall_basecolor_512.png
    /apartment_3f
      apartment_3f_wall_basecolor_512.png
    /apartment_2f_long
      apartment_2f_long_wall_basecolor_512.png
```

## Naming convention

- `<asset>_<mapType>_<resolution>.png`
- `mapType`: `basecolor | roughness | metalness | normal | ao | emissive`

## Color space

- `basecolor`, `emissive`: `sRGB`
- `roughness`, `metalness`, `normal`, `ao`: `Linear`

## Notes

- `bin_small`: маленькая декоративная урна с текстурой деревянных планок.
- `bin_medium`: металлический бак среднего размера (бывший `bin_small` в старой нотации).
- `tank_large`: большой синий пластиковый бак с отдельной крышкой.
- Для мусора сейчас используются базовые цветовые карты (`basecolor`) для каждого типа.
- Для домов у каждого типа теперь отдельная текстура стен:
  - `single_house` -> `single_house_wall_basecolor_512.png`
  - `townhouse` -> `townhouse_wall_basecolor_512.png`
  - `apartment_3f` -> `apartment_3f_wall_basecolor_512.png`
  - `apartment_2f_long` -> `apartment_2f_long_wall_basecolor_512.png`
- Разрешение теста: `512x512`.
- Для финальных ассетов дизайнер может придерживаться той же структуры и naming.
