export type FieldType = 
  | 'text' | 'textarea' | 'email' | 'phone' | 'url' | 'number' | 'address'
  | 'date' | 'time' | 'datetime' | 'select' | 'radio' | 'checkbox'
  | 'file' | 'image' | 'signature' | 'rating' | 'scale'
  | 'section' | 'divider' | 'html' | 'calculation';

export type ValidationType = 
  | 'required' | 'email' | 'phone' | 'url' | 'min' | 'max' 
  | 'minLength' | 'maxLength' | 'pattern' | 'custom';

export type LogicOperator = 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan';

export interface FormStyle {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  headerBackgroundColor?: string; // NEW: Header background color
  textColor: string;
  borderColor: string;
  borderRadius: string;
  fontFamily: string;
  fontSize: string;
  spacing: string;
  padding: string;
}

export interface ValidationRule {
  type: ValidationType;
  value?: any;
  message: string;
}

export interface Option {
  label: string;
  value: string;
  icon?: string;
}

export interface ConditionalLogic {
  fieldId: string;
  operator: LogicOperator;
  value: any;
  actions: ('show' | 'hide' | 'enable' | 'disable' | 'require')[];
}

export interface FormField {
  id: string;
  type: FieldType;
  label: string;
  name: string;
  placeholder?: string;
  description?: string;
  defaultValue?: any;
  required: boolean;
  validation?: ValidationRule[];
  options?: Option[];
  logic?: {
    enabled: boolean;
    rules: {
      fieldId: string;
      operator: LogicOperator;
      value: any;
    }[];
    action: 'show' | 'hide';
    strategy: 'all' | 'any';
  };
  style?: {
    width?: string; // CSS width override
    height?: string;
    color?: string;
    backgroundColor?: string;
    borderColor?: string;
    borderRadius?: string;
    borderWidth?: string;
    fontSize?: string;
    padding?: string;
    marginTop?: string;
    marginBottom?: string;
  };
  advanced?: {
    multiple?: boolean;
    accept?: string;
    maxSize?: number;
    rows?: number;
    min?: number;
    max?: number;
    step?: number;
    pattern?: string;
    correctAnswer?: any;
    points?: number;
    explanation?: string;
  };
  position: {
    x: number;
    y: number;
    width: number; // grid columns 1-12
    order: number;
  };
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
  fields: FormField[];
  collapsed: boolean;
}

export type HeaderElementType = 'title' | 'subtitle' | 'text' | 'image' | 'link';

export interface HeaderElement {
  id: string;
  type: HeaderElementType;
  content: string;
  style?: {
    textAlign?: 'left' | 'center' | 'right';
    fontSize?: string;
    fontWeight?: 'normal' | 'bold';
    color?: string;
  };
}

export interface FormIntro {
  show: boolean;
  images: string[];
  title: string;
  description: string;
  content?: string; // For rich text content
  buttonText: string;
}

export interface FormConfig {
  id: string;
  title: string; // NEW: Explicit title
  description?: string;
  logo?: string;
  header: HeaderElement[];
  intro: FormIntro; // NEW: Section 0
  theme: 'modern' | 'glass' | 'neo' | 'minimal' | 'cyber'; // NEW: 5 themes
  type: 'event' | 'survey' | 'application' | 'contact' | 'payment';
  contactEmail: string;
  contactPhone?: string;
  deadline?: string;
  location?: string;
  maxResponses?: number;
  allowMultiple?: boolean;
  showProgress?: boolean;
  // NEW: Test & Timer settings
  isTest?: boolean;
  timeLimit?: number; // In minutes
  passScore?: number;
  showTimer?: boolean;
  
  redirectUrl?: string;
  thankYouMessage?: string;
  sections: FormSection[];
  style: FormStyle;
  access?: {
    visibility: 'public' | 'private' | 'restricted';
    password?: string;
    allowedEmails?: string[];
    requireCaptcha: boolean;
    limitByIp: boolean;
    accessHours?: {
      start: string;
      end: string;
    };
  };
  created: string;
  updated: string;
  status: 'draft' | 'published' | 'archived';
}

export interface FormResponse {
  id: string;
  formId: string;
  submittedAt: string;
  data: Record<string, any>;
  status: 'pending' | 'approved' | 'rejected';
  metadata: {
    ip: string;
    userAgent: string;
    duration: number;
  };
}

export type ToolboxItem = {
  id: string;
  type: FieldType;
  label: string;
  icon: string;
  category: 'basic' | 'advanced' | 'layout' | 'special';
  description: string;
  defaultConfig: Partial<FormField>;
  color?: string;
};
