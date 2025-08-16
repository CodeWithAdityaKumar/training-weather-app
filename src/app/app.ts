import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('weather-app');
  
  // Weather app properties
  cityName = '';
  weatherData: any = null;
  loading = false;
  error = '';
  recentSearches: string[] = [];
  
  // API key - In a real app, this should be in environment variables
  private apiKey = 'b58066b09d57429e87b201112251608'; // WeatherAPI key
  private apiUrl = 'https://api.weatherapi.com/v1/current.json';
  
  // Math object for template access
  Math = Math;
  
  constructor() {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      this.recentSearches = JSON.parse(saved);
    }
  }
  
  // Search weather for current city name
  searchWeather() {
    if (!this.cityName.trim()) {
      this.error = 'Please enter a city name';
      return;
    }
    
    this.getWeatherData(this.cityName.trim());
  }
  
  // Search weather for a specific city (from recent searches)
  searchWeatherByCity(city: string) {
    this.cityName = city;
    this.getWeatherData(city);
  }
  
  // Get weather data from API
  getWeatherData(city: string) {
    this.loading = true;
    this.error = '';
    
    // Real API call using WeatherAPI
    fetch(`${this.apiUrl}?key=${this.apiKey}&q=${city}&aqi=no`)
      .then(response => {
        if (!response.ok) {
          throw new Error('City not found');
        }
        return response.json();
      })
      .then(data => {
        this.loading = false;
        // Transform WeatherAPI data to match our template structure
        this.weatherData = {
          name: data.location.name,
          sys: { country: data.location.country },
          main: {
            temp: data.current.temp_c,
            feels_like: data.current.feelslike_c,
            humidity: data.current.humidity,
            pressure: data.current.pressure_mb,
            temp_min: data.current.temp_c - 2, // WeatherAPI doesn't provide min/max, so we estimate
            temp_max: data.current.temp_c + 2
          },
          weather: [{
            main: data.current.condition.text.split(' ')[0], // First word for main condition
            description: data.current.condition.text.toLowerCase()
          }],
          wind: {
            speed: data.current.wind_kph / 3.6 // Convert kph to m/s
          },
          visibility: data.current.vis_km * 1000 // Convert km to meters
        };
        this.addToRecentSearches(city);
      })
      .catch(error => {
        this.loading = false;
        this.error = 'Could not find weather data for this city. Please try again.';
        console.error('Error fetching weather data:', error);
      });
  }
  
  // Add city to recent searches
  addToRecentSearches(city: string) {
    const cityCapitalized = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();
    
    // Remove if already exists
    this.recentSearches = this.recentSearches.filter(c => c.toLowerCase() !== city.toLowerCase());
    
    // Add to beginning
    this.recentSearches.unshift(cityCapitalized);
    
    // Keep only last 5 searches
    if (this.recentSearches.length > 5) {
      this.recentSearches = this.recentSearches.slice(0, 5);
    }
    
    // Save to localStorage
    localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
  }
  
  // Get weather icon based on weather condition
  getWeatherIcon() {
    if (!this.weatherData || !this.weatherData.weather || !this.weatherData.weather[0]) {
      return '🌤️';
    }
    
    const weather = this.weatherData.weather[0].description.toLowerCase();
    
    // Enhanced weather condition matching for WeatherAPI
    if (weather.includes('clear') || weather.includes('sunny')) {
      return '☀️';
    } else if (weather.includes('cloud') || weather.includes('overcast')) {
      return '☁️';
    } else if (weather.includes('rain') || weather.includes('shower')) {
      return '🌧️';
    } else if (weather.includes('drizzle')) {
      return '🌦️';
    } else if (weather.includes('thunderstorm') || weather.includes('thunder')) {
      return '⛈️';
    } else if (weather.includes('snow') || weather.includes('blizzard')) {
      return '❄️';
    } else if (weather.includes('mist') || weather.includes('fog') || weather.includes('haze')) {
      return '🌫️';
    } else if (weather.includes('wind')) {
      return '💨';
    } else {
      return '🌤️';
    }
  }
  
  // Clear error message
  clearError() {
    this.error = '';
  }
}
