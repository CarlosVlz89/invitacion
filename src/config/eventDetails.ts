/**
 * CONFIGURACIÓN MAESTRA CENTRALIZADA DEL EVENTO — MONTSERRAT & GERARDO (2027)
 *
 * Única fuente editable de protocolo familiar, recinto único, itinerario,
 * doble código de vestimenta por Tier, política Solo Adultos, hospedaje
 * segmentado, mesa de regalos, datos bancarios, fecha límite RSVP y WhatsApp.
 */

export interface ProtocolPerson {
  readonly name: string;
  readonly memorialNote?: string;
}

export interface ParentGroup {
  readonly label: string;
  readonly members: readonly ProtocolPerson[];
}

export interface GodparentPair {
  readonly id: string;
  readonly roleLabel: string;
  readonly names: string;
}

export interface GodparentsSectionConfig {
  readonly title: string;
  readonly introQuote: string;
  readonly pairs: readonly GodparentPair[];
}

export interface ProtocolDetails {
  readonly blessingHeading: string;
  readonly welcomeQuote: string;
  readonly brideParents: ParentGroup;
  readonly groomParents: ParentGroup;
  readonly godparents: GodparentsSectionConfig;
}

export interface VenueMoment {
  readonly id: string;
  readonly tag: string;
  readonly title: string;
  readonly dateLabel: string;
  readonly timeLabel: string;
}

export interface MainVenueConfig {
  readonly name: string;
  readonly cityState: string;
  readonly address: string;
  readonly mapsUrl: string;
  readonly moments: {
    readonly tierACivil: VenueMoment;
    readonly saturdayWedding: VenueMoment;
  };
}

export interface ItineraryMilestone {
  readonly id: string;
  readonly time: string;
  readonly title: string;
  readonly description: string;
  readonly locationHint?: string;
}

export interface DressCodeSwatch {
  readonly name: string;
  readonly swatchClass: string;
}

export interface DressCodeProfile {
  readonly id: string;
  readonly eventTitle: string;
  readonly attireLabel: string;
  readonly womenGuidance: string;
  readonly menGuidance: string;
  readonly paletteLabel: string;
  readonly suggestedPalette: readonly DressCodeSwatch[];
  readonly editorialNote: string;
  readonly pinterestUrl: string;
  readonly pinterestLabel: string;
  readonly pinterestAriaLabel: string;
  readonly genericPinterestAriaLabel?: string;
}

export interface DressCodeConfig {
  readonly title: string;
  readonly tierACivil: DressCodeProfile;
  readonly religiousFormal: DressCodeProfile;
}

export interface AdultsOnlyPolicy {
  readonly title: string;
  readonly description: string;
}

export interface HotelPhoneContact {
  readonly display: string;
  readonly href: string;
}

export interface HostHotelRecommendation {
  readonly id: string;
  readonly badgeLabel: string;
  readonly name: string;
  readonly cityState: string;
  readonly detailsNote: string;
  readonly whatsappBookingUrl: string;
  readonly whatsappBookingLabel: string;
}

export interface PartnerHotelRecommendation {
  readonly id: string;
  readonly badgeLabel: string;
  readonly name: string;
  readonly cityState: string;
  readonly detailsNote: string;
  readonly groupCode: string;
  readonly benefits: readonly string[];
  readonly reservationPhones: readonly HotelPhoneContact[];
  readonly websiteUrl: string;
  readonly websiteLabel: string;
}

export interface GiftRegistryItem {
  readonly id: string;
  readonly storeName: string;
  readonly subtitle: string;
  readonly eventNumber: string;
  readonly url: string;
}

export interface BankTransferDetails {
  readonly introNote: string;
  readonly banco: string;
  readonly beneficiario: string;
  readonly clabe: string;
  readonly cuenta: string;
}

export interface RsvpConfig {
  readonly deadlineDateLabel: string;
  readonly deadlineNote: string;
}

export interface ClosingLetterConfig {
  readonly heading: string;
  readonly openingParagraphs: readonly string[];
  readonly tierAMiddleParagraph: string;
  readonly tierBMiddleParagraph: string;
  readonly closingParagraph: string;
  readonly signOff: string;
  readonly signature: string;
}

export interface EventDetailsConfig {
  readonly coupleNames: string;
  readonly weddingYear: string;
  readonly weddingTargetIso: string;
  readonly protocol: ProtocolDetails;
  readonly venue: MainVenueConfig;
  readonly itinerary: {
    readonly friday: {
      readonly heading: string;
      readonly dateLabel: string;
      readonly items: readonly ItineraryMilestone[];
    };
    readonly saturday: {
      readonly heading: string;
      readonly dateLabel: string;
      readonly items: readonly ItineraryMilestone[];
    };
  };
  readonly dressCode: DressCodeConfig;
  readonly adultsOnlyPolicy: AdultsOnlyPolicy;
  readonly lodging: {
    readonly tierAHostHotel: HostHotelRecommendation;
    readonly tierBPartnerHotel: PartnerHotelRecommendation;
  };
  readonly gifts: {
    readonly introNote: string;
    readonly closingNote: string;
    readonly registries: readonly GiftRegistryItem[];
    readonly bankTransfer: BankTransferDetails;
  };
  readonly rsvp: RsvpConfig;
  readonly closingLetter: ClosingLetterConfig;
  readonly whatsapp: {
    readonly contactPhone: string;
    readonly displayPhone: string;
  };
}

export const EVENT_DETAILS: EventDetailsConfig = {
  coupleNames: 'Montserrat & Gerardo',
  weddingYear: '2027',
  weddingTargetIso: '2027-07-17T14:00:00',
  protocol: {
    blessingHeading:
      'Con la bendición de Dios y el amor eterno de nuestros padres',
    welcomeQuote:
      'Entre tantos caminos, la vida nos permitió encontrarnos. Hoy elegimos caminar juntos para siempre.',
    brideParents: {
      label: 'Padres de la Novia',
      members: [
        { name: 'Erika Berenice Limas Camacho' },
        { name: 'Juan Ignacio Alvarado Barajas' },
      ],
    },
    groomParents: {
      label: 'Padres del Novio',
      members: [
        { name: 'María Carolina Vélez Martínez' },
        {
          name: 'Gerardo Ramón Martínez Díaz †',
          memorialNote: 'Siempre presente en nuestros corazones.',
        },
      ],
    },
    godparents: {
      title: 'Nuestros padrinos',
      introQuote:
        'Quienes nos acompañan con su cariño y ejemplo en el camino del matrimonio.',
      pairs: [
        {
          id: 'velacion',
          roleLabel: 'Padrinos de velación',
          names: 'Gabriela Hernández y Enrique Limas',
        },
        {
          id: 'arras',
          roleLabel: 'Padrinos de arras',
          names: 'Esperanza Gutiérrez y Andrés Pompa',
        },
        {
          id: 'lazo',
          roleLabel: 'Padrinos de lazo',
          names: 'Laura Domínguez y Jonathan Limas',
        },
      ],
    },
  },
  venue: {
    name: 'Jardín Alma',
    cityState: 'Jiutepec, Morelos',
    address: 'Begonias 10, Atlacomulco, 62560 Jiutepec, Mor.',
    mapsUrl: 'https://maps.app.goo.gl/M5GvFViYSgSHkyFC8',
    moments: {
      tierACivil: {
        id: 'civil-viernes',
        tag: 'Viernes · Evento Íntimo',
        title: 'Ceremonia Civil',
        dateLabel: 'Viernes 16 de Julio',
        timeLabel: '18:00 hrs',
      },
      saturdayWedding: {
        id: 'boda-sabado',
        tag: 'Sábado · Celebración Principal',
        title: 'Ceremonia Religiosa y Recepción',
        dateLabel: 'Sábado 17 de Julio',
        timeLabel: '13:30 hrs',
      },
    },
  },
  itinerary: {
    // Exclusivo Tier A (Viernes 16 de julio de 2027)
    friday: {
      heading: 'Boda civil',
      dateLabel: 'Viernes 16 de julio de 2027',
      items: [
        {
          id: 'fri-1',
          time: '6:00 p. m.',
          title: 'Ceremonia civil',
          description: 'Ceremonia civil íntima en Jardín Alma.',
          locationHint: 'Jardín Alma',
        },
        {
          id: 'fri-2',
          time: '7:00 p. m.',
          title: 'Icebreaker',
          description:
            'Un momento para convivir, brindar y disfrutar juntos antes del gran día.',
        },
      ],
    },
    // Universal (Sábado 17 de Julio, 2027)
    saturday: {
      heading: 'Día de la Boda',
      dateLabel: 'Sábado 17 de Julio, 2027',
      items: [
        {
          id: 'sat-1',
          time: '13:30',
          title: 'Cita de Invitados',
          description: 'Bienvenida en Jardín Alma.',
          locationHint: 'Jardín Alma',
        },
        {
          id: 'sat-2',
          time: '14:00',
          title: 'Ceremonia Religiosa',
          description: '14:00 a 15:00 hrs · Bendición de nuestra unión.',
        },
        {
          id: 'sat-3',
          time: '15:00',
          title: 'Cóctel de Bienvenida',
          description: '15:00 a 16:00 hrs · Aperitivos y brindis en el jardín.',
        },
        {
          id: 'sat-4',
          time: '16:00',
          title: 'Banquete',
          description:
            '16:00 a 17:00 hrs · Comida y celebración con nuestras familias y amigos.',
        },
        {
          id: 'sat-5',
          time: '17:00',
          title: 'Inicio de la Fiesta',
          description: 'Música, baile y celebración.',
        },
      ],
    },
  },
  dressCode: {
    title: 'Dress Code',
    tierACivil: {
      id: 'civil-cocktail',
      eventTitle: 'Boda civil',
      attireLabel: 'Etiqueta cocktail',
      womenGuidance: 'vestido corto.',
      menGuidance: 'traje.',
      paletteLabel: 'Tonos neutros y cálidos',
      suggestedPalette: [
        { name: 'Arena', swatchClass: 'bg-swatch-arena' },
        { name: 'Camel', swatchClass: 'bg-swatch-camel' },
        { name: 'Terracota Suave', swatchClass: 'bg-swatch-terracota' },
        { name: 'Taupe', swatchClass: 'bg-swatch-taupe' },
        { name: 'Espresso', swatchClass: 'bg-swatch-espresso-warm' },
      ],
      editorialNote:
        'Con mucho cariño, les pedimos reservar el color blanco exclusivamente para la novia y el azul marino exclusivamente para el novio.',
      pinterestUrl: 'https://pin.it/acHfyfRiT',
      pinterestLabel: 'Ver inspiración en Pinterest',
      pinterestAriaLabel:
        'Ver inspiración en Pinterest para Boda civil, etiqueta cocktail (se abre en una pestaña nueva)',
    },
    religiousFormal: {
      id: 'formal-attire',
      eventTitle: 'Boda religiosa',
      attireLabel: 'Etiqueta formal',
      womenGuidance: 'vestido largo.',
      menGuidance: 'traje formal.',
      paletteLabel: 'Tonos pastel',
      suggestedPalette: [
        { name: 'Rosa Empolvado', swatchClass: 'bg-swatch-rosa' },
        { name: 'Lavanda', swatchClass: 'bg-swatch-lavanda' },
        { name: 'Azul Polvo', swatchClass: 'bg-swatch-azul' },
        { name: 'Salvia Pastel', swatchClass: 'bg-swatch-salvia' },
        { name: 'Durazno', swatchClass: 'bg-swatch-durazno' },
      ],
      editorialNote:
        'Con mucho cariño, les pedimos reservar los tonos blanco y marfil exclusivamente para la novia y el color negro exclusivamente para el novio.',
      pinterestUrl: 'https://pin.it/3UI6ASAqb',
      pinterestLabel: 'Ver inspiración en Pinterest',
      pinterestAriaLabel:
        'Ver inspiración en Pinterest para Boda religiosa, etiqueta formal (se abre en una pestaña nueva)',
      genericPinterestAriaLabel:
        'Ver inspiración en Pinterest de etiqueta formal (se abre en una pestaña nueva)',
    },
  },
  adultsOnlyPolicy: {
    title: 'Solo Adultos',
    description:
      'Deseamos que todos puedan disfrutar plenamente de este día tan especial, por lo que hemos decidido que nuestra celebración sea exclusivamente para adultos. Agradecemos su comprensión.',
  },
  lodging: {
    tierAHostHotel: {
      id: 'hotel-alma-boutique',
      badgeLabel: 'Hotel Sede',
      name: 'Hotel Alma Boutique',
      cityState: 'Jiutepec, Morelos',
      detailsNote:
        'Las reservaciones se realizan directamente vía WhatsApp Business del hotel.',
      whatsappBookingUrl: 'https://wa.me/message/PO63KQ22FUESM1?src=qr',
      whatsappBookingLabel: 'Reservar por WhatsApp en Hotel Alma Boutique',
    },
    tierBPartnerHotel: {
      id: 'hosteria-las-quintas',
      badgeLabel: 'Hotel con Convenio',
      name: 'Hostería Las Quintas Cuernavaca',
      cityState: 'Cuernavaca, Morelos',
      detailsNote:
        'Al realizar tu reservación, menciona el código de convenio para disfrutar de los beneficios exclusivos de nuestra boda.',
      groupCode: 'B17MYG',
      benefits: [
        'Descuento en tarifa',
        'Copa de bienvenida',
        'Descuento en maquillaje, peinado y spa',
        'Descuento del 20% en Brunch Dominical',
      ],
      reservationPhones: [
        { display: '777 349 1957', href: 'tel:+527773491957' },
        { display: '777 135 9048', href: 'tel:+527771359048' },
      ],
      websiteUrl: 'https://hosterialasquintas.com.mx',
      websiteLabel: 'Visitar sitio web de Hostería Las Quintas',
    },
  },
  gifts: {
    introNote:
      'El mejor regalo es contar con su presencia en este día tan especial. Si desean tener un detalle con nosotros, les agradecemos de corazón que formen parte del comienzo de nuestra nueva vida juntos.',
    closingNote: 'Gracias por ser parte de nuestra historia.',
    registries: [
      {
        id: 'liverpool',
        storeName: 'Liverpool',
        subtitle: 'Mesa de Regalos',
        eventNumber: '60094549',
        url: 'https://mesaderegalos.liverpool.com.mx/milistaderegalos/60094549',
      },
      {
        id: 'palacio',
        storeName: 'El Palacio de Hierro',
        subtitle: 'Mesa de Regalos',
        eventNumber: '5005848',
        url: 'https://www.elpalaciodehierro.com/listaregalos#/event/5005848',
      },
    ],
    bankTransfer: {
      introNote:
        'Si prefieren obsequiarnos un detalle monetario, les compartimos nuestros datos bancarios.',
      banco: 'Santander',
      beneficiario: 'José Gerardo Martínez Vélez',
      clabe: '014180566171568708',
      cuenta: '56617156870',
    },
  },
  rsvp: {
    deadlineDateLabel: '1 de julio, 2027',
    deadlineNote: 'Confirmar antes del 1 de julio, 2027',
  },
  closingLetter: {
    heading: 'Con amor, los novios',
    openingParagraphs: [
      'La vida nos ha regalado la fortuna de encontrarnos, de crecer juntos y de construir una historia que hoy estamos listos para continuar como matrimonio.',
      'Cada uno de ustedes ocupa un lugar especial en nuestras vidas y, por eso, no podríamos imaginar este momento sin su compañía.',
    ],
    tierAMiddleParagraph:
      'Deseamos que este fin de semana esté lleno de abrazos, risas, amor y recuerdos que podamos guardar para siempre.',
    tierBMiddleParagraph:
      'Deseamos que nuestra celebración esté llena de abrazos, risas, amor y recuerdos que podamos guardar para siempre.',
    closingParagraph:
      'Gracias por ser parte de nuestra historia y por acompañarnos en el comienzo de nuestro para siempre.',
    signOff: 'Con todo nuestro cariño,',
    signature: 'Montserrat & Gerardo',
  },
  whatsapp: {
    contactPhone: '525525764101',
    displayPhone: '+52 55 2576 4101',
  },
};
