"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useGoogleMaps } from "./google-maps-provider"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, MapPin, Loader2 } from "lucide-react"

interface PlaceResult {
  placeId: string
  name: string
  address: string
  lat: number
  lng: number
}

interface PlaceSearchProps {
  onPlaceSelect: (place: PlaceResult) => void
}

export function PlaceSearch({ onPlaceSelect }: PlaceSearchProps) {
  const { isLoaded } = useGoogleMaps()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<PlaceResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const autocompleteService = useRef<google.maps.places.AutocompleteService | null>(null)
  const placesService = useRef<google.maps.places.PlacesService | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isLoaded && !autocompleteService.current) {
      autocompleteService.current = new google.maps.places.AutocompleteService()
      // Create a dummy element for PlacesService
      const div = document.createElement("div")
      placesService.current = new google.maps.places.PlacesService(div)
    }
  }, [isLoaded])

  // Close results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const searchPlaces = useCallback(async (input: string) => {
    if (!autocompleteService.current || !input.trim()) {
      setResults([])
      return
    }

    setIsSearching(true)
    
    try {
      const predictions = await new Promise<google.maps.places.AutocompletePrediction[]>(
        (resolve, reject) => {
          autocompleteService.current!.getPlacePredictions(
            {
              input,
              componentRestrictions: { country: "jp" }, // Restrict to Japan
              types: ["establishment", "geocode"],
            },
            (results, status) => {
              if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                resolve(results)
              } else {
                reject(status)
              }
            }
          )
        }
      )

      const placeResults: PlaceResult[] = await Promise.all(
        predictions.slice(0, 5).map(
          (prediction) =>
            new Promise<PlaceResult>((resolve) => {
              placesService.current!.getDetails(
                {
                  placeId: prediction.place_id,
                  fields: ["name", "formatted_address", "geometry", "place_id"],
                },
                (place, status) => {
                  if (
                    status === google.maps.places.PlacesServiceStatus.OK &&
                    place?.geometry?.location
                  ) {
                    resolve({
                      placeId: place.place_id || prediction.place_id,
                      name: place.name || prediction.structured_formatting.main_text,
                      address: place.formatted_address || prediction.description,
                      lat: place.geometry.location.lat(),
                      lng: place.geometry.location.lng(),
                    })
                  } else {
                    resolve({
                      placeId: prediction.place_id,
                      name: prediction.structured_formatting.main_text,
                      address: prediction.description,
                      lat: 0,
                      lng: 0,
                    })
                  }
                }
              )
            })
        )
      )

      setResults(placeResults.filter((p) => p.lat !== 0))
      setShowResults(true)
    } catch {
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  const handleSelect = (place: PlaceResult) => {
    onPlaceSelect(place)
    setQuery("")
    setResults([])
    setShowResults(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="장소 검색 (도쿄, 시부야 등...)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                searchPlaces(query)
              }
            }}
            className="pl-9"
          />
        </div>
        <Button
          type="button"
          onClick={() => searchPlaces(query)}
          disabled={isSearching || !query.trim()}
        >
          {isSearching ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "검색"
          )}
        </Button>
      </div>

      {/* Search Results Dropdown */}
      {showResults && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 rounded-lg border border-border bg-card shadow-lg">
          <ul className="max-h-64 overflow-auto py-2">
            {results.map((place) => (
              <li key={place.placeId}>
                <button
                  type="button"
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-accent transition-colors"
                  onClick={() => handleSelect(place)}
                >
                  <MapPin className="h-5 w-5 shrink-0 text-primary mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-medium text-foreground truncate">{place.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{place.address}</p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
