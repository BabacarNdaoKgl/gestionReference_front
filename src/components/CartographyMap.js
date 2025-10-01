// src/components/CartographyMap.jsx
import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { createHospital,toggleHospitalStatus } from '../services/hospitalService';
import {  updateHopital} from '../services/hopitalService';

import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Stepper,
  Step,
  StepLabel,
  Checkbox,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Avatar,
  MenuItem,
  Alert,
  CircularProgress,
  Snackbar
} from '@mui/material';

import {
  AddLocation,
  MyLocation,
  ZoomIn,
  ZoomOut,
  Save,
  Cancel,
  LocalHospital,
  Satellite,
  Terrain,
  Person,
  MedicalServices,
  Groups,
  Map as MapIcon,
  GpsFixed,
  Edit // 🔥 AJOUTEZ CET IMPORT
} from '@mui/icons-material';

// Configuration de la carte
const mapContainerStyle = {
  width: '100%',
  height: '120%'
};

// Centre sur le Sénégal
const defaultCenter = {
  lat: 14.4974,
  lng: -14.4524
};

// Zoom pour voir tout le pays
const DEFAULT_ZOOM = 7;

const ICONS = {
  confirmed: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
  pending: 'http://maps.google.com/mapfiles/ms/icons/purple-dot.png',
  inactive: "http://maps.google.com/mapfiles/ms/icons/purple-dot.png",
  active: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
  user: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  current: 'http://maps.google.com/mapfiles/ms/icons/yellow-dot.png'
};

// Services disponibles
const AVAILABLE_SERVICES = [
  'Consultation VIH',
  'Dépistage VIH',
  'Traitement ARV',
  'PTME (Prévention Transmission Mère-Enfant)',
  'Suivi biologique',
  'Conseil et soutien psychosocial',
  'Prévention IST',
  'Distribution préservatifs',
  'Prise en charge des infections opportunistes'
];

// Types de prestataires
const PROVIDER_TYPES = [
  { value: 'medecin-pec', label: 'Médecin de PEC', icon: <MedicalServices /> },
  { value: 'assistant-social', label: 'Assistant Social', icon: <Groups /> },
  { value: 'pediatre', label: 'Pédiatre', icon: <Person /> }
];

const GOOGLE_MAPS_API_KEY = 'AIzaSyAF89Nvk0ymdkSjMWv_2t-TYrfx43mF_YQ';

const CartographyMap = ({ hospitals, onHospitalUpdate,  onHospitalAdd, language = 'fr' }) => {
  const [map, setMap] = useState(null);
   const [selectedHospital, setSelectedHospital] = useState(null);
   const [clickedPosition, setClickedPosition] = useState(null);
   const [userLocation, setUserLocation] = useState(null);
   const [mapType, setMapType] = useState('roadmap');
  const [zoomLevel, setZoomLevel] = useState(DEFAULT_ZOOM);
   const [geocoding, setGeocoding] = useState(null);
   const [showAddDialog, setShowAddDialog] = useState(false);
   const [locationInfo, setLocationInfo] = useState(null);
   const [loadingLocation, setLoadingLocation] = useState(false);
   const [mapLoaded, setMapLoaded] = useState(false);
   const [loadingAction, setLoadingAction] = useState(false);
   const [showUserInfo, setShowUserInfo] = useState(false);

  // Nouveaux états pour le système d'étapes
  const [activeStep, setActiveStep] = useState(0);
  const [selectedServices, setSelectedServices] = useState([]);
  const [providers, setProviders] = useState([]);
  const [currentProvider, setCurrentProvider] = useState({
    type: '',
    nom: '',
    nom_prestataire: '',
    prenom: '',
    specialite: '',
    telephone: '', // ← AJOUTEZ
    email: '' // ← AJOUTEZ
  });

  const [hospitalForm, setHospitalForm] = useState({
    nom: '',
    description: '',
    ville: '',
    pays: '',
    telephoneFixe: '',
    type: 'hopital',
    latitude: 0,
    longitude: 0
  });

  // Steps pour le stepper
  const steps = ['Services', 'Informations générales', 'Prestataires'];

   useEffect(() => {
      if (map) {
        locateUser();
      }
    }, [map]);


  const locateUser = useCallback(() => {
    if (!map || !navigator.geolocation) return;

    setLoadingLocation(true);

    // Utiliser watchPosition pour une géolocalisation continue et précise
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const userLoc = { lat: latitude, lng: longitude };

        console.log('📍 Position détectée:', latitude, longitude, `Précision: ${accuracy}m`);

        // Arrêter le watch après avoir obtenu une position précise
        if (accuracy <= 20) {
          navigator.geolocation.clearWatch(watchId);
        }

        setUserLocation(userLoc);
        setShowUserInfo(false);

        if (map) {
          // Centrer d'abord sur la position
          map.panTo(userLoc);

          // Zoom progressif après un court délai
          setTimeout(() => {
            // Zoom adaptatif selon la précision
            const zoomLevel = accuracy < 10 ? 19 : accuracy < 20 ? 18 : accuracy < 50 ? 17 : accuracy < 100 ? 16 : 15;
            map.setZoom(zoomLevel);
            setLoadingLocation(false);
          }, 1000);
        }
      },
      (error) => {
        console.error('Erreur géolocalisation:', error);
        navigator.geolocation.clearWatch(watchId);
        setLoadingLocation(false);

        // Fallback vers getCurrentPosition si watchPosition échoue
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const userLoc = { lat: latitude, lng: longitude };

          setUserLocation(userLoc);
          setShowUserInfo(false);

            if (map) {
              map.panTo(userLoc);
              setTimeout(() => {
              map.setZoom(15);
          setLoadingLocation(false);
              }, 1000);
            }
        },
          (fallbackError) => {
            console.error('Erreur fallback géolocalisation:', fallbackError);
          setLoadingLocation(false);

            const senegalCenter = { lat: 14.4974, lng: -14.4524 };
            setUserLocation(senegalCenter);
          setShowUserInfo(true);

          if (map) {
              map.panTo(senegalCenter);
              map.setZoom(DEFAULT_ZOOM);
          }
        },
        {
          enableHighAccuracy: true,
            timeout: 30000,
            maximumAge: 0
          }
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
          maximumAge: 0
        }
      );
    }, [map]);

    useEffect(() => {
      if (map) locateUser();
    }, [map, locateUser]);

const onMapLoad = useCallback((mapInstance) => {
    setMap(mapInstance);
    setMapLoaded(true);

    if (window.google) {
      setGeocoding(new window.google.maps.Geocoder());
    }
  }, []);

   const onLoadError = useCallback((error) => {
    console.error('Erreur Google Maps:', error);
     setMapLoaded(false);
   }, []);

  // Géocodage inverse pour obtenir l'adresse depuis les coordonnées
  const getAddressFromCoords = async (lat, lng) => {
    if (!geocoding) return null;

    try {
      const response = await geocoding.geocode({ location: { lat, lng } });
      if (response.results[0]) {
        return response.results[0];
      }
    } catch (error) {
      console.error('Erreur géocodage:', error);
    }
    return null;
  };

  // Extraire ville et pays de l'adresse
  const extractLocationInfo = (addressComponents) => {
    let ville = '';
    let pays = '';

    addressComponents.forEach(component => {
      if (component.types.includes('locality')) {
        ville = component.long_name;
      }
      if (component.types.includes('country')) {
        pays = component.long_name;
      }
    });

    return { ville, pays };
  };

   // Gestion du clic sur la carte
   const onMapClick = useCallback(async (event) => {
     const lat = event.latLng.lat();
     const lng = event.latLng.lng();

    // Vérifier si le clic est à la position utilisateur
    if (userLocation && 
        Math.abs(lat - userLocation.lat) < 0.0001 && 
        Math.abs(lng - userLocation.lng) < 0.0001) {
      
      // Clic à la position utilisateur - vérifier s'il y a un hôpital
      const existingHospital = hospitals.find(h => 
        h.latitude && h.longitude &&
        Math.abs(h.latitude - userLocation.lat) < 0.0001 && 
        Math.abs(h.longitude - userLocation.lng) < 0.0001
      );

      if (existingHospital) {
        // Afficher les détails de l'hôpital existant
        setSelectedHospital(existingHospital);
        return;
      } else {
        // Demander confirmation pour ajouter un établissement
        const confirmAdd = window.confirm("Voulez-vous ajouter un établissement de santé à votre position actuelle ?\n\nCliquez sur OK pour ajouter, ou Annuler pour sortir.");
        
        if (!confirmAdd) {
          console.log("Ajout annulé par l'utilisateur");
          return;
        }
      }
    } else {
      // Clic ailleurs sur la carte
     const confirmAdd = window.confirm("Voulez-vous ajouter un établissement à cet emplacement ?\n\nCliquez sur OK pour ajouter, ou Annuler pour sortir.");

     if (!confirmAdd) {
       console.log("Ajout annulé par l'utilisateur");
        return;
      }
     }

     setClickedPosition({ lat, lng });
     setLoadingLocation(true);

    // Réinitialisation du formulaire et des étapes
    setActiveStep(0);
    setSelectedServices([]);
    setProviders([]);
    setCurrentProvider({ type: '', nom: '', nom_prestataire: '', prenom: '', specialite: '', telephone: '', email: '' });

     const addressResult = await getAddressFromCoords(lat, lng);

     if (addressResult) {
       const locationInfo = extractLocationInfo(addressResult.address_components);
       setLocationInfo({
         ...locationInfo,
         adresseComplete: addressResult.formatted_address,
         latitude: lat,
         longitude: lng
       });

       setHospitalForm(prev => ({
         ...prev,
         ville: locationInfo.ville || '',
         pays: locationInfo.pays || 'Sénégal',
         latitude: lat,
         longitude: lng,
         nom: locationInfo.ville ? `Nouvelle Structure - ${locationInfo.ville}` : 'Nouvelle Structure'
       }));
     } else {
       setLocationInfo({
         ville: 'Ville inconnue',
         pays: 'Sénégal',
         adresseComplete: `Position: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
         latitude: lat,
         longitude: lng
       });

       setHospitalForm(prev => ({
         ...prev,
         latitude: lat,
         longitude: lng,
         nom: 'Nouvelle Structure'
       }));
    }

       setShowAddDialog(true);
    setLoadingLocation(false);
  }, [geocoding, userLocation, hospitals]);

  // Fonctions pour la gestion des services
  const handleServiceToggle = (service) => {
    setSelectedServices(prev =>
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  // Fonctions pour la gestion des prestataires
  const handleAddProvider = () => {
    if (currentProvider.type && currentProvider.nom_prestataire && currentProvider.prenom) {
      setProviders(prev => [...prev, { ...currentProvider, id: Date.now() }]);
      setCurrentProvider({ type: '', nom: '', nom_prestataire: '', prenom: '', specialite: '', telephone: '', email: '' });
    }
  };

  const handleRemoveProvider = (providerId) => {
    setProviders(prev => prev.filter(p => p.id !== providerId));
  };

  const handleProviderChange = (field, value) => {
    setCurrentProvider(prev => {
      const updated = { ...prev, [field]: value };
      
      // Génération automatique des valeurs cachées
      if (field === 'type') {
        // Générer la spécialité automatiquement
        let specialite = '';
        if (value === 'Assistant Social') {
          specialite = 'Sociologue';
        } else if (value === 'Pédiatre') {
          specialite = 'Pédiatre';
        } else if (value === 'Médecin de PEC') {
          specialite = 'Généraliste';
        }
        updated.specialite = specialite;
        
        // L'email sera généré quand nom_prestataire et prénom seront saisis
      }
      
      // Générer le nom complet et l'email quand le prénom ou nom_prestataire change
      if ((field === 'prenom' || field === 'nom_prestataire') && updated.type) {
        const nomPrestataire = (updated.nom_prestataire || '').trim();
        const prenomPrestataire = (updated.prenom || '').trim();
        
        if (nomPrestataire && prenomPrestataire) {
          updated.nom = `${nomPrestataire} ${prenomPrestataire}`;
          
          // Générer l'email basé sur le nom du prestataire
          const emailBase = `${nomPrestataire.toLowerCase()}.${prenomPrestataire.toLowerCase()}`;
          updated.email = `${emailBase}@gmail.com`;
        }
      }
      
      return updated;
    });
  };

  // Navigation dans les étapes
  const handleNext = () => {
    // Vérifier que tous les champs requis sont remplis
    if (activeStep === 0) {
      // Étape 1: Services - au moins un service doit être sélectionné
      if (selectedServices.length === 0) {
        alert("Veuillez sélectionner au moins un service");
        return;
      }
    } else if (activeStep === 1) {
      // Étape 2: Informations générales - nom doit être rempli
      if (!hospitalForm.nom.trim()) {
        alert("Veuillez remplir le nom de l'établissement");
        return;
      }
    } else if (activeStep === 2) {
      // Étape 3: Prestataires - au moins un prestataire doit être ajouté
      if (providers.length === 0) {
        alert("Veuillez ajouter au moins un prestataire");
        return;
      }
    }
    
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  // Fonction pour vérifier si on peut passer à l'étape suivante
  const canProceedToNext = () => {
    if (activeStep === 0) {
      return selectedServices.length > 0;
    } else if (activeStep === 1) {
      return hospitalForm.nom.trim() !== '';
    } else if (activeStep === 2) {
      return providers.length > 0;
    }
    return true;
  };

  // Gestion du clic sur un marqueur existant
 const onMarkerClick = useCallback((hospital) => {
   setSelectedHospital(hospital);
 }, []);

  const fitMapToHospitals = useCallback(() => {
    if (!map || hospitals.length === 0) return;

    const bounds = new window.google.maps.LatLngBounds();

    hospitals.forEach(hospital => {
      if (hospital.latitude && hospital.longitude) {
        bounds.extend(new window.google.maps.LatLng(hospital.latitude, hospital.longitude));
      }
    });

    if (userLocation) {
      bounds.extend(new window.google.maps.LatLng(userLocation.lat, userLocation.lng));
    }

    map.fitBounds(bounds);

    const listener = window.google.maps.event.addListener(map, 'idle', function() {
      if (map.getZoom() > 15) map.setZoom(15);
      window.google.maps.event.removeListener(listener);
    });
  }, [map, hospitals, userLocation]);

  useEffect(() => {
    if (map && hospitals.length > 0) {
      setTimeout(fitMapToHospitals, 1000);
    }
  }, [map, hospitals, fitMapToHospitals]);

  const handleAddAtUserLocation = useCallback(async () => {
    if (!userLocation) return;

    const confirmAdd = window.confirm("Voulez-vous ajouter un établissement à votre position actuelle ?\n\nCliquez sur OK pour ajouter, ou Annuler pour sortir.");

    if (!confirmAdd) {
      console.log("Ajout annulé par l'utilisateur");
      return;
    }

    setLoadingLocation(true);

    try {
      const addressResult = await getAddressFromCoords(userLocation.lat, userLocation.lng);

      if (addressResult) {
        const locationInfo = extractLocationInfo(addressResult.address_components);

        setLocationInfo({
          ...locationInfo,
          adresseComplete: addressResult.formatted_address,
          latitude: userLocation.lat,
          longitude: userLocation.lng
        });

        setHospitalForm(prev => ({
          ...prev,
          ville: locationInfo.ville || 'Ziguinchor',
          pays: locationInfo.pays || 'Sénégal',
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          nom: locationInfo.ville ? `Nouvelle Structure - ${locationInfo.ville}` : 'Nouvelle Structure - Ziguinchor'
        }));
      } else {
        setLocationInfo({
          ville: 'Ziguinchor',
          pays: 'Sénégal',
          adresseComplete: `Position actuelle: ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}`,
          latitude: userLocation.lat,
          longitude: userLocation.lng
        });

        setHospitalForm(prev => ({
          ...prev,
          ville: 'Ziguinchor',
          pays: 'Sénégal',
          latitude: userLocation.lat,
          longitude: userLocation.lng,
          nom: 'Nouvelle Structure - Ziguinchor'
        }));
      }

      setShowAddDialog(true);
      setShowUserInfo(false);
    } catch (error) {
      console.error('Erreur lors du géocodage:', error);
    } finally {
      setLoadingLocation(false);
    }
  }, [userLocation, geocoding]);

  const cancelAdding = () => {
    setClickedPosition(null);
    setShowAddDialog(false);
    setLocationInfo(null);
    setSelectedHospital(null);
      setActiveStep(0);
      setSelectedServices([]);
      setProviders([]);
      setIsEditMode(false);
      setEditingHospital(null);

      // Réinitialiser le formulaire
      setHospitalForm({
        nom: '',
        description: '',
        ville: '',
        pays: '',
        telephoneFixe: '',
        type: 'hopital',
        latitude: 0,
        longitude: 0
      });
    };

  useEffect(() => {
    if (!navigator.geolocation) {
      console.warn('La géolocalisation n est pas supportée');
    return;
  }

    navigator.permissions?.query({ name: 'geolocation' })
      .then(permissionStatus => {
        console.log('Permission géolocation:', permissionStatus.state);
      })
      .catch(console.error);
  }, []);

// Fonction utilitaire pour convertir les types vers l'enum
const convertToEnumType = (type) => {
  const typeMap = {
    'medecin-pec': 'MEDECIN_PEC',
    'assistant-social': 'ASSISTANT_SOCIAL',
    'pediatre': 'PEDIATRE'
  };
  return typeMap[type] || 'MEDECIN_PEC';
};

   // 🔥 NOUVEAUX ÉTATS POUR LA MODIFICATION
    const [editingHospital, setEditingHospital] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);

    // ... reste du code existant ...

    // 🔥 FONCTION POUR DÉMARRER LA MODIFICATION
    const handleEditHospital = (hospital) => {
      console.log('🔄 Début modification hôpital:', hospital);

      setEditingHospital(hospital);
      setIsEditMode(true);

      // Pré-remplir le formulaire avec les données existantes
      setHospitalForm({
        nom: hospital.nom || '',
        description: hospital.description || '',
        ville: hospital.ville || '',
        pays: hospital.pays || '',
        telephoneFixe: hospital.telephoneFixe || '',
        type: hospital.type || 'hopital',
        latitude: hospital.latitude || 0,
        longitude: hospital.longitude || 0
      });

      // Charger les services existants
      if (hospital.services) {
        setSelectedServices(hospital.services.map(s => s.type || s));
      }

      // Charger les prestataires existants
      if (hospital.prestataires) {
        setProviders(hospital.prestataires.map(p => ({
          id: p.id || Date.now() + Math.random(),
          nom: p.nom || '',
          type: p.type ? p.type.toLowerCase().replace('_', '-') : '',
          specialite: p.specialite || '',
          telephone: p.telephone || '',
          email: p.email || ''
        })));
      }

      // Afficher le dialog
      setShowAddDialog(true);
      setActiveStep(0);
    };


// 🔥 AJOUTEZ CES FONCTIONS DANS LE COMPOSANT CartographyMap

// Fonction pour afficher les notifications
const showNotification = (message, type = 'success') => {
  // Implémentation simple avec alert - vous pouvez adapter avec un système de toast
  if (type === 'error') {
    alert(`❌ ${message}`);
  } else {
    alert(`✅ ${message}`);
  }
};

// Fonction pour sauvegarder un nouvel hôpital (déjà partiellement existante)
const saveNewHospital = async () => {
  if (!locationInfo) return;

   const newHospital = {
      nom: hospitalForm.nom,
      description: hospitalForm.description,
      ville: hospitalForm.ville,
      pays: hospitalForm.pays,
      telephoneFixe: hospitalForm.telephoneFixe,
      type: hospitalForm.type,
      latitude: locationInfo.latitude,
      longitude: locationInfo.longitude,
      adresseComplete: locationInfo.adresseComplete,
    services: selectedServices.map(serviceName => ({
      type: serviceName,
      nomPrestataire: "",
      typePrestataire: "",
      specialitePrestataire: "",
      contactPrestataire: ""
    })),
    prestataires: providers.map(provider => ({
      nom: provider.nom,
      type: convertToEnumType(provider.type),
      specialite: provider.specialite || '',
      telephone: provider.telephone || '',
      email: provider.email || ''
    })),
      status: 'pending',
    active: true,
      dateCreation: new Date().toISOString().split('T')[0]
    };

  try {
     const savedHospital = await createHospital(newHospital);

    if (onHospitalAdd) {
      onHospitalAdd(savedHospital);
    }

     // Le marqueur changera automatiquement de couleur grâce à la logique dynamique

    cancelAdding();
     showNotification('🏥 Hôpital ajouté avec succès! En attente de validation.', 'success');
     console.log("✅ Hôpital enregistré:", savedHospital);
   } catch (error) {
     console.error("❌ Erreur lors de l'enregistrement:", error);
     showNotification("Erreur lors de l'enregistrement de l'établissement", 'error');
   }
};
    // 🔥 FONCTION POUR SAUVEGARDER LES MODIFICATIONS
  // 🔥 FONCTION POUR SAUVEGARDER LES MODIFICATIONS AVEC L'APPEL API
  const saveEditedHospital = async () => {
    if (!editingHospital) return;

    try {
      const updatedHospitalData = {
        nom: hospitalForm.nom,
        description: hospitalForm.description,
        ville: hospitalForm.ville,
        pays: hospitalForm.pays,
        telephoneFixe: hospitalForm.telephoneFixe,
        type: hospitalForm.type,
        latitude: hospitalForm.latitude || editingHospital.latitude,
        longitude: hospitalForm.longitude || editingHospital.longitude,
        adresseComplete: locationInfo?.adresseComplete || editingHospital.adresseComplete,
        services: selectedServices.map(serviceName => ({
          type: serviceName,
          nomPrestataire: "",
          typePrestataire: "",
          specialitePrestataire: "",
          contactPrestataire: ""
        })),
        prestataires: providers.map(provider => ({
          nom: provider.nom,
          type: convertToEnumType(provider.type),
          specialite: provider.specialite || '',
          telephone: provider.telephone || '',
          email: provider.email || ''
        })),
        active: editingHospital.active, // Garder le statut actuel
        status: editingHospital.status // Garder le statut actuel
      };

      console.log('🔄 Sauvegarde modifications pour:', editingHospital.id, updatedHospitalData);

      // 🔥 APPEL API POUR METTRE À JOUR L'HÔPITAL
      const result = await updateHopital(editingHospital.id, updatedHospitalData);
      console.log('✅ Hôpital modifié avec succès:', result);

      // Mettre à jour l'état local
      if (onHospitalUpdate) {
        onHospitalUpdate(editingHospital.id, result);
      }

      // Réinitialiser et fermer
      cancelAdding();
      setSelectedHospital(null);
      showNotification('✅ Hôpital modifié avec succès!', 'success');

  } catch (error) {
      console.error('❌ Erreur modification hôpital:', error);
      showNotification('❌ Erreur lors de la modification de l\'hôpital', 'error');
    }
  };


    // 🔥 MODIFIER LA FONCTION saveNewHospital POUR GÉRER LES DEUX CAS
    const saveHospital = async () => {
      if (isEditMode && editingHospital) {
        await saveEditedHospital();
      } else {
        await saveNewHospital();
      }
    };

  // Fonction pour activer/désactiver un hôpital
  const handleToggleHospitalStatus = async (hospitalId, activate) => {
    setLoadingAction(true);
    try {
      const updatedHospital = await toggleHospitalStatus(hospitalId, activate);

      if (onHospitalUpdate) {
        onHospitalUpdate(hospitalId, updatedHospital);
      }

      setSelectedHospital(null);
      console.log(`✅ Hôpital ${activate ? 'activé' : 'désactivé'}:`, updatedHospital);
    } catch (error) {
      console.error(`❌ Erreur lors de ${activate ? 'l\'activation' : 'la désactivation'}:`, error);
      alert(`Erreur lors de ${activate ? 'l\'activation' : 'la désactivation'}`);
  } finally {
    setLoadingAction(false);
  }
};

  const handleFormChange = (field, value) => {
    setHospitalForm(prev => ({ ...prev, [field]: value }));
  };

  // Contrôles de la carte
  const zoomIn = () => map && map.setZoom(map.getZoom() + 1);
  const zoomOut = () => map && map.setZoom(map.getZoom() - 1);

  const changeMapType = (type) => {
    setMapType(type);
  };

  const confirmedHospitals = hospitals.filter(h => h.active);
  const pendingHospitals = hospitals.filter(h => !h.active);

  // Rendu des différentes étapes
  const renderStepContent = (step) => {
    switch (step) {
      case 0: // Services
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Services disponibles
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Sélectionnez les services proposés par cet établissement
            </Typography>

            <List>
              {AVAILABLE_SERVICES.map((service) => (
                <ListItem key={service} button onClick={() => handleServiceToggle(service)}>
                  <ListItemIcon>
                    <Checkbox
                      edge="start"
                      checked={selectedServices.includes(service)}
                      tabIndex={-1}
                      disableRipple
                    />
                  </ListItemIcon>
                  <ListItemText primary={service} />
                </ListItem>
              ))}
            </List>
          </Box>
        );

      case 1: // Informations générales
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Informations générales
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Remplissez les informations de base de l'établissement
            </Typography>

            {/* Formulaire d'ajout d'un prestataire */}
            <Box sx={{ mb: 3, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                Ajouter un prestataire
              </Typography>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Type de prestataire</InputLabel>
                <Select
                  value={currentProvider.type}
                  label="Type de prestataire"
                  onChange={(e) => handleProviderChange('type', e.target.value)}
                >
                  {PROVIDER_TYPES.map((provider) => (
                    <MenuItem key={provider.value} value={provider.value}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {provider.icon}
                        {provider.label}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Champ nom_prestataire visible */}
              <TextField
                fullWidth
                label="Nom du prestataire"
                value={currentProvider.nom_prestataire || ''}
                onChange={(e) => handleProviderChange('nom_prestataire', e.target.value)}
                sx={{ mb: 2 }}
                placeholder="Ex: Diop"
              />

              {/* Champ prénom visible */}
              <TextField
                fullWidth
                label="Prénom du prestataire"
                value={currentProvider.prenom || ''}
                onChange={(e) => handleProviderChange('prenom', e.target.value)}
                sx={{ mb: 2 }}
                placeholder="Ex: Marie"
              />

              {/* Champs cachés - générés automatiquement */}
              <input type="hidden" value={currentProvider.nom} />
              <input type="hidden" value={currentProvider.specialite} />
              <input type="hidden" value={currentProvider.email} />

                {/* 🔹 CHAMPS VISIBLES */}
                      <TextField
                        fullWidth
                        label="Téléphone (optionnel)"
                        value={currentProvider.telephone || ''}
                        onChange={(e) => handleProviderChange('telephone', e.target.value)}
                        sx={{ mb: 2 }}
                        placeholder="Ex: +221 XX XXX XX XX"
                      />

              <Button
                variant="outlined"
                onClick={handleAddProvider}
                disabled={!currentProvider.type || !currentProvider.nom_prestataire || !currentProvider.prenom}
                sx={{ mt: 2 }}
              >
                Ajouter le prestataire
              </Button>

              {/* Récapitulatif des valeurs générées automatiquement - EN BAS */}
              {currentProvider.type && currentProvider.nom_prestataire && currentProvider.prenom && (
                <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    <strong>📋 Récapitulatif des valeurs générées automatiquement :</strong>
                  </Typography>
                  <Typography variant="body2">
                    <strong>Nom complet :</strong> {currentProvider.nom}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Spécialité :</strong> {currentProvider.specialite}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Email :</strong> {currentProvider.email}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Récapitulatif des prestataires ajoutés - EN BAS */}
            <Box sx={{ mt: 3, border: 1, borderColor: 'divider', borderRadius: 1, p: 2 }}>
              <Typography variant="h6" gutterBottom>
                📋 Récapitulatif des prestataires ({providers.length})
              </Typography>

              {providers.length === 0 ? (
                <Alert severity="warning">
                  ⚠️ Aucun prestataire ajouté. Veuillez ajouter au moins un prestataire pour continuer.
                </Alert>
              ) : (
                <List>
                  {providers.map((provider) => {
                    const providerType = PROVIDER_TYPES.find(p => p.value === provider.type);
  return (
                      <ListItem
                        key={provider.id}
                        secondaryAction={
                          <IconButton
                            edge="end"
                            onClick={() => handleRemoveProvider(provider.id)}
                            color="error"
                            size="small"
                          >
                            <Cancel />
                          </IconButton>
                        }
                        sx={{ border: 1, borderColor: 'divider', borderRadius: 1, mb: 1 }}
                      >
                        <ListItemIcon>
                          <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                            {providerType?.icon}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="subtitle2" fontWeight="bold">
                              {provider.nom}
                            </Typography>
                          }
                          secondary={
                            <Box>
                              <Typography variant="body2" color="primary">
                                {providerType?.label}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                Spécialité: {provider.specialite}
                              </Typography>
                              {provider.telephone && (
                                <Typography variant="body2" color="text.secondary">
                                  📞 {provider.telephone}
                                </Typography>
                              )}
                              <Typography variant="body2" color="text.secondary">
                                📧 {provider.email}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                    );
                  })}
                </List>
              )}
            </Box>

          </Box>
        );

      case 2: // Prestataires
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Prestataires de soins
            </Typography>

            {locationInfo && (
              <Alert severity="info" sx={{ mb: 2 }}>
                <Typography variant="body2">
                  📍 <strong>Emplacement:</strong> {locationInfo.adresseComplete}
                </Typography>
                <Typography variant="body2">
                  🏙️ <strong>Ville:</strong> {locationInfo.ville} | 🌍 <strong>Pays:</strong> {locationInfo.pays}
                </Typography>
              </Alert>
            )}

            <TextField
              fullWidth
              label="Nom de l'établissement *"
              value={hospitalForm.nom}
              onChange={(e) => handleFormChange('nom', e.target.value)}
              sx={{ mb: 2 }}
            />

            <Box display="flex" gap={2} sx={{ mb: 2 }}>
              <TextField
                label="Ville"
                value={hospitalForm.ville}
                onChange={(e) => handleFormChange('ville', e.target.value)}
                fullWidth
              />
              <TextField
                label="Pays"
                value={hospitalForm.pays}
                onChange={(e) => handleFormChange('pays', e.target.value)}
                fullWidth
              />
            </Box>

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Type d'établissement</InputLabel>
              <Select
                value={hospitalForm.type}
                label="Type d'établissement"
                onChange={(e) => handleFormChange('type', e.target.value)}
              >
                <MenuItem value="hopital">Hôpital</MenuItem>
                <MenuItem value="clinique">Clinique</MenuItem>
                <MenuItem value="centre-sante">Centre de Santé</MenuItem>
                <MenuItem value="dispensaire">Dispensaire</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Téléphone"
              value={hospitalForm.telephoneFixe}
              onChange={(e) => handleFormChange('telephoneFixe', e.target.value)}
            />

            {/* Récapitulatif */}
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Récapitulatif
                </Typography>
                <Typography variant="body2">
                  <strong>Services sélectionnés:</strong> {selectedServices.length}
                </Typography>
                <Typography variant="body2">
                  <strong>Prestataires ajoutés:</strong> {providers.length}
                </Typography>
              </CardContent>
            </Card>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ height: '80vh', width: '100%', position: 'relative' }}>
      {/* Contrôles de carte */}
       <Box
              sx={{
                position: 'absolute',
                top: 120,
                right: 10,
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                backgroundColor: 'white',
                padding: 2,
                borderRadius: 2,
                boxShadow: 3
              }}
            >
              <Typography variant="body2" fontWeight="bold">Navigation</Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <IconButton onClick={zoomIn} size="small" color="primary" title="Zoomer">
                  <ZoomIn />
                </IconButton>
                <IconButton onClick={zoomOut} size="small" color="primary" title="Dézoomer">
                  <ZoomOut />
                </IconButton>

                 <IconButton
                      onClick={() => {
              if (!navigator.geolocation) {
                alert("❌ Votre navigateur ne supporte pas la géolocalisation");
                return;
              }

              setLoadingLocation(true);

              // Fonction pour traiter la position avec précision maximale
              const processPosition = (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                const userLoc = { lat: latitude, lng: longitude };

                console.log('✅ Position exacte trouvée:', {
                  latitude,
                  longitude,
                  accuracy: `${accuracy}m de précision`
                });

                setUserLocation(userLoc);
                setShowUserInfo(false);

                if (map) {
                  map.panTo(userLoc);
                  
                  // Zoom adaptatif selon la précision
                  const zoomLevel = accuracy < 10 ? 19 : accuracy < 20 ? 18 : accuracy < 50 ? 17 : accuracy < 100 ? 16 : 15;
                  map.setZoom(zoomLevel);
                }

                setLoadingLocation(false);
              };

              navigator.geolocation.getCurrentPosition(
                (position) => {
                  processPosition(position);
                },
                (error) => {
                  console.error('❌ Erreur géolocalisation:', error);
                  setLoadingLocation(false);

                  let errorMessage = "Impossible de déterminer votre position";
                  switch(error.code) {
                    case error.PERMISSION_DENIED:
                      errorMessage = "📍 Autorisation de localisation refusée. Veuillez autoriser la géolocalisation dans les paramètres de votre navigateur.";
                      break;
                    case error.POSITION_UNAVAILABLE:
                      errorMessage = "📍 Information de localisation indisponible (GPS désactivé ?)";
                      break;
                    case error.TIMEOUT:
                      errorMessage = "📍 Délai de localisation dépassé. Réessayez.";
                      break;
                  }

                        const ziguinchor = { lat: 12.5833, lng: -16.2719 };
                        setUserLocation(ziguinchor);
                        setShowUserInfo(true);

                        if (map) {
                          map.panTo(ziguinchor);
                    map.setZoom(12);
                  }

                  alert(errorMessage);
                },
                {
                  enableHighAccuracy: true,
                  timeout: 30000, // Timeout plus long pour plus de précision
                  maximumAge: 0, // Pas de cache pour position la plus récente
                  enableHighAccuracy: true // Forcer la haute précision
                }
              );
                      }}
                      size="small"
            color="primary"
            title={loadingLocation ? "Recherche de votre position..." : "Me localiser sur ma position exacte"}
            disabled={loadingLocation}
          >
            <Box sx={{ position: 'relative', display: 'inline-flex' }}>
              <MyLocation
                sx={{
                  fontSize: 20,
                  color: loadingLocation ? 'action.disabled' : 'primary.main'
                }}
              />
              {loadingLocation && (
                <CircularProgress
                  size={24}
                  sx={{
                    color: 'primary.main',
                    position: 'absolute',
                    top: -2,
                    left: -2,
                    zIndex: 1,
                  }}
                />
              )}
            </Box>
                    </IconButton>
              </Box>

              <Typography variant="body2" fontWeight="bold" sx={{ mt: 1 }}>Vue</Typography>
              <Box display="flex" flexDirection="column" gap={0.5}>
                <IconButton
                  size="small"
                  onClick={() => changeMapType('roadmap')}
                  color={mapType === 'roadmap' ? 'primary' : 'default'}
                >
                  <MapIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => changeMapType('satellite')}
                  color={mapType === 'satellite' ? 'primary' : 'default'}
                >
                  <Satellite fontSize="small" />
                </IconButton>
              </Box>
            </Box>

{/* Carte Google Maps */}
<LoadScript
  googleMapsApiKey={GOOGLE_MAPS_API_KEY}
  libraries={['places', 'geometry']}
  onError={onLoadError}
>
  <GoogleMap
    mapContainerStyle={mapContainerStyle}
          center={userLocation || defaultCenter}
          zoom={zoomLevel}
    onLoad={onMapLoad}
    onClick={onMapClick}
    options={{
      mapTypeId: mapType,
      streetViewControl: true,
      mapTypeControl: false,
      fullscreenControl: true
    }}
  >
           {/* Hôpitaux - EXCLURE ceux à la position utilisateur */}
    {hospitals
      .filter(hospital =>
               !userLocation || 
               (Math.abs(hospital.latitude - userLocation.lat) > 0.0001 || 
                Math.abs(hospital.longitude - userLocation.lng) > 0.0001)
             )
             .map(hospital => (
        <Marker
          key={hospital.id}
                 position={{ lat: hospital.latitude, lng: hospital.longitude }}
                 icon={hospital.active ? ICONS.active : ICONS.inactive}
                 zIndex={10}
                 onClick={() => onMarkerClick(hospital)}
        />
      ))
    }

           {/* Position cliquée */}
           {clickedPosition && (
        <Marker
               position={clickedPosition}
               icon={ICONS.current}
               title="Emplacement sélectionné pour ajout"
             />
           )}

           {/* Marqueur de position utilisateur - UN SEUL qui change de couleur */}
    {userLocation && (
        <Marker
          position={userLocation}
          icon={{
                 url: (() => {
                   // Vérifier s'il y a un hôpital à cette position
                   const hospitalAtPosition = hospitals.find(h => 
                     h.latitude && h.longitude &&
                     Math.abs(h.latitude - userLocation.lat) < 0.0001 && 
                     Math.abs(h.longitude - userLocation.lng) < 0.0001
                   );
                   
                   if (hospitalAtPosition) {
                     // Si hôpital actif → Rouge, sinon → Violet
                     return hospitalAtPosition.active ? ICONS.active : ICONS.inactive;
                   } else {
                     // Pas d'hôpital → Rouge (position libre)
                     return 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';
                   }
                 })(),
            scaledSize: { width: 40, height: 40 }
          }}
               title={(() => {
                 const hospitalAtPosition = hospitals.find(h => 
                   h.latitude && h.longitude &&
                   Math.abs(h.latitude - userLocation.lat) < 0.0001 && 
                   Math.abs(h.longitude - userLocation.lng) < 0.0001
                 );
                 
                 if (hospitalAtPosition) {
                   return hospitalAtPosition.active ? "Hôpital actif - Cliquez pour voir les détails" : "Hôpital en attente de validation - Cliquez pour voir les détails";
                 } else {
                   return "Votre position actuelle - Cliquez pour ajouter un établissement";
                 }
               })()}
               zIndex={20}
          onClick={() => {
                 // Vérifier s'il y a déjà un hôpital à cette position
                 const existingHospital = hospitals.find(h => 
                   h.latitude && h.longitude &&
                   Math.abs(h.latitude - userLocation.lat) < 0.0001 && 
                   Math.abs(h.longitude - userLocation.lng) < 0.0001
                 );

                 if (existingHospital) {
                   // Afficher les détails de l'hôpital existant
                   setSelectedHospital(existingHospital);
            } else {
                   // Demander confirmation pour ajouter un établissement à cette position
                   const confirmAdd = window.confirm("Voulez-vous ajouter un établissement de santé à votre position actuelle ?\n\nCliquez sur OK pour ajouter, ou Annuler pour sortir.");
                   
                   if (confirmAdd) {
                     setClickedPosition(userLocation);
                     setLoadingLocation(true);
                     
                     // Réinitialisation du formulaire et des étapes
                     setActiveStep(0);
                     setSelectedServices([]);
                     setProviders([]);
                     setCurrentProvider({ type: '', nom: '', nom_prestataire: '', prenom: '', specialite: '', telephone: '', email: '' });
                     
                     // Géocodage pour obtenir l'adresse
                     getAddressFromCoords(userLocation.lat, userLocation.lng).then(addressResult => {
                       if (addressResult) {
                         const locationInfo = extractLocationInfo(addressResult.address_components);
                         setLocationInfo({
                           ...locationInfo,
                           adresseComplete: addressResult.formatted_address,
                           latitude: userLocation.lat,
                           longitude: userLocation.lng
                         });
                         
                         setHospitalForm(prev => ({
                           ...prev,
                           ville: locationInfo.ville || '',
                           pays: locationInfo.pays || 'Sénégal',
                           latitude: userLocation.lat,
                           longitude: userLocation.lng,
                           nom: locationInfo.ville ? `Nouvelle Structure - ${locationInfo.ville}` : 'Nouvelle Structure'
                         }));
                       } else {
                         setLocationInfo({
                           ville: 'Ville inconnue',
                           pays: 'Sénégal',
                           adresseComplete: `Position: ${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}`,
                           latitude: userLocation.lat,
                           longitude: userLocation.lng
                         });
                         
                         setHospitalForm(prev => ({
                           ...prev,
                           latitude: userLocation.lat,
                           longitude: userLocation.lng,
                           nom: 'Nouvelle Structure'
                         }));
                       }
                       
                       setShowAddDialog(true);
                       setLoadingLocation(false);
                     });
                   }
            }
          }}
        />
           )}

           // 🔥 MODIFIER L'INFO WINDOW POUR AJOUTER LE BOUTON MODIFIER
    {selectedHospital && (
      <InfoWindow
        position={{
          lat: selectedHospital.latitude || selectedHospital.lat || defaultCenter.lat,
          lng: selectedHospital.longitude || selectedHospital.lng || defaultCenter.lng
        }}
        onCloseClick={() => setSelectedHospital(null)}
      >
                <Box sx={{ maxWidth: 280, p: 0, borderRadius: 2, overflow: 'hidden' }}>
                  {/* Header stylé avec gradient */}
                  <Box sx={{ 
                    background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                    color: 'white',
                    p: 2,
                    borderRadius: '8px 8px 0 0'
                  }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 36, height: 36 }}>
                        🏥
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h6" fontWeight="bold" sx={{ fontSize: '1rem', lineHeight: 1.2 }}>
            {selectedHospital.nom}
          </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Box sx={{ 
                            width: 8, 
                            height: 8, 
                            borderRadius: '50%', 
                            bgcolor: selectedHospital.active ? '#4caf50' : '#f44336' 
                          }} />
                          <Typography variant="caption" sx={{ opacity: 0.9 }}>
                            {selectedHospital.active ? 'Actif' : 'En attente'}
          </Typography>
                        </Box>
                      </Box>
                    </Box>
                  </Box>

                  {/* Contenu principal */}
                  <Box sx={{ p: 2, bgcolor: 'white' }}>
                    {/* Informations clés */}
                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography variant="body2" sx={{ color: '#666', fontSize: '0.875rem' }}>
              📍 {selectedHospital.ville}, {selectedHospital.pays}
            </Typography>
                      </Box>
                      
            {selectedHospital.telephoneFixe && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Typography variant="body2" sx={{ color: '#666', fontSize: '0.875rem' }}>
                📞 {selectedHospital.telephoneFixe}
            </Typography>
          </Box>
                      )}

                      {selectedHospital.description && (
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            color: '#555', 
                            fontSize: '0.8rem',
                            fontStyle: 'italic',
                            lineHeight: 1.4,
                            mt: 1
                          }}
                        >
                          "{selectedHospital.description.length > 80 
                            ? selectedHospital.description.substring(0, 80) + '...' 
                            : selectedHospital.description}"
                      </Typography>
                      )}
                    </Box>

                    {/* Services compacts */}
                    {selectedHospital.services && selectedHospital.services.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1, color: '#333' }}>
                          🩺 Services ({selectedHospital.services.length})
        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {selectedHospital.services.slice(0, 2).map((service, index) => (
                            <Chip
              key={index}
                              label={typeof service === 'string' ? service : service.type}
                              size="small"
                              variant="outlined"
              sx={{
                                fontSize: '0.75rem',
                                height: 24,
                                '& .MuiChip-label': { px: 1 }
                              }}
                            />
                          ))}
                          {selectedHospital.services.length > 2 && (
                            <Chip
                              label={`+${selectedHospital.services.length - 2}`}
                  size="small"
                              variant="outlined"
                              sx={{ 
                                fontSize: '0.75rem',
                                height: 24,
                                '& .MuiChip-label': { px: 1 }
                              }}
                            />
                          )}
              </Box>
              </Box>
                    )}

                    {/* Bouton d'action compact */}
                    <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <Button
          size="small"
                        variant="outlined"
                        onClick={() => handleEditHospital(selectedHospital)}
                        startIcon={<Edit sx={{ fontSize: 16 }} />}
                        sx={{ 
                          fontSize: '0.75rem',
                          py: 0.5,
                          px: 1.5,
                          minWidth: 'auto'
                        }}
                      >
                        Modifier
        </Button>
      </Box>
    </Box>
                </Box>
              </InfoWindow>
            )}

            // 🔥 MODIFIER LE DIALOG POUR AFFICHER LE MODE ÉDITION
            <Dialog
              open={showAddDialog}
              onClose={cancelAdding}
              maxWidth="md"
                     fullWidth
            >
              <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                  <AddLocation color="primary" />
                  {isEditMode ? `Modifier ${editingHospital?.nom}` : 'Ajouter un établissement de santé'}
                  </Box>
                <Stepper activeStep={activeStep} sx={{ mt: 2 }}>
                  {steps.map((label) => (
                    <Step key={label}>
                      <StepLabel>{label}</StepLabel>
                    </Step>
                  ))}
                </Stepper>
              </DialogTitle>

              <DialogContent>
                {renderStepContent(activeStep)}
              </DialogContent>

              <DialogActions>
                <Button onClick={activeStep === 0 ? cancelAdding : handleBack}>
                  {activeStep === 0 ? 'Annuler' : 'Retour'}
                </Button>
                <Button
                  onClick={activeStep === steps.length - 1 ? saveHospital : handleNext}
                  variant="contained"
                  disabled={
                    (activeStep === steps.length - 1 && !hospitalForm.nom.trim()) ||
                    (activeStep < steps.length - 1 && !canProceedToNext())
                  }
                >
                  {activeStep === steps.length - 1 ?
                    (isEditMode ? 'Mettre à jour' : 'Enregistrer') :
                    'Suivant'
                  }
                </Button>
              </DialogActions>
            </Dialog>
        </GoogleMap>
      </LoadScript>



            {/* Indicateurs */}
            {loadingLocation && (
              <Snackbar
                open={loadingLocation}
                message="📡 Détection de votre position..."
              />
            )}

            <Box
              sx={{
                position: 'absolute',
                bottom: 10,
                left: 10,
                backgroundColor: 'info.main',
                color: 'white',
                padding: 1,
                borderRadius: 1,
                zIndex: 1000
              }}
            >
              <Typography variant="body2">
                🎯 Cliquez sur la carte pour ajouter un établissement
              </Typography>
            </Box>

            {!mapLoaded && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 1000,
                  textAlign: 'center'
                }}
              >
                <CircularProgress />
                <Typography variant="body2" sx={{ mt: 1 }}>
                  Chargement de la carte...
                </Typography>
              </Box>
            )}
          </Box>
        );
      };

      export default CartographyMap;