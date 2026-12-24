import { useI18n } from '@/i18n'
import { redesignCopy } from '@/i18n/redesign-copy'
import type { InlineCopyDictionary } from '@/i18n/types'

// Preserve the shared row's existing English fallback; the normal locale layer translates it.
const SHARED_EN = {
  yourAgents: 'Your agents',
  allAgents: 'All agents',
  sharedAccountsTitle: 'AI accounts & keys',
  sharedAccountsDescription: 'Shared by all your agents. Managed in Settings.',
  openInSettings: 'Open in Settings'
}

interface AgentDirectoryCopy {
  yourAgents: string
  allAgents: string
  sharedAccountsTitle: string
  sharedAccountsDescription: string
  openInSettings: string
  addSection: string
  createAgent: string
  importAgent: string
  sectionDialog: {
    create: string
    helper: string
    name: string
    title: string
  }
}

const COPY: InlineCopyDictionary<AgentDirectoryCopy> = {
  en: {
    ...SHARED_EN,
    addSection: 'Add section',
    importAgent: 'Import agent from file…',
    createAgent: 'Create agent',
    sectionDialog: {
      title: 'Add section',
      name: 'Section name',
      create: 'Create section',
      helper:
        "Organize agents under a heading, like Clients. After you create it, use an agent's menu to move it here."
    }
  },
  fr: {
    ...SHARED_EN,
    addSection: 'Ajouter une section',
    importAgent: 'Importer un agent depuis un fichier…',
    createAgent: 'Créer un agent',
    sectionDialog: {
      title: 'Ajouter une section',
      name: 'Nom de la section',
      create: 'Créer la section',
      helper:
        'Organisez les agents sous un titre, comme Clients. Une fois la section créée, utilisez le menu d’un agent pour l’y déplacer.'
    }
  },
  de: {
    ...SHARED_EN,
    addSection: 'Abschnitt hinzufügen',
    importAgent: 'Agent aus Datei importieren…',
    createAgent: 'Agent erstellen',
    sectionDialog: {
      title: 'Abschnitt hinzufügen',
      name: 'Name des Abschnitts',
      create: 'Abschnitt erstellen',
      helper:
        'Ordne Agenten unter einer Überschrift wie Kunden an. Nachdem du den Abschnitt erstellt hast, kannst du einen Agenten über sein Menü hierher verschieben.'
    }
  },
  es: {
    ...SHARED_EN,
    addSection: 'Añadir sección',
    importAgent: 'Importar agente desde archivo…',
    createAgent: 'Crear agente',
    sectionDialog: {
      title: 'Añadir sección',
      name: 'Nombre de la sección',
      create: 'Crear sección',
      helper:
        'Organiza agentes bajo un encabezado, como Clientes. Después de crearla, usa el menú de un agente para moverlo aquí.'
    }
  },
  ja: {
    ...SHARED_EN,
    addSection: 'セクションを追加',
    importAgent: 'ファイルからエージェントを読み込む…',
    createAgent: 'エージェントを作成',
    sectionDialog: {
      title: 'セクションを追加',
      name: 'セクション名',
      create: 'セクションを作成',
      helper:
        '「クライアント」のような見出しの下にエージェントを整理します。作成後は、エージェントのメニューからここへ移動できます。'
    }
  },
  zh: {
    ...SHARED_EN,
    addSection: '添加分区',
    importAgent: '从文件导入智能体…',
    createAgent: '创建智能体',
    sectionDialog: {
      title: '添加分区',
      name: '分区名称',
      create: '创建分区',
      helper: '在“客户”这样的标题下整理智能体。创建后，使用智能体的菜单将其移到这里。'
    }
  },
  'zh-hant': {
    ...SHARED_EN,
    addSection: '新增分區',
    importAgent: '從檔案匯入智慧體…',
    createAgent: '建立智慧體',
    sectionDialog: {
      title: '新增分區',
      name: '分區名稱',
      create: '建立分區',
      helper: '在「客戶」這樣的標題下整理智慧體。建立後，使用智慧體的選單將其移到這裡。'
    }
  },
  ru: {
    ...SHARED_EN,
    addSection: 'Добавить раздел',
    importAgent: 'Импортировать агента из файла…',
    createAgent: 'Создать агента',
    sectionDialog: {
      title: 'Добавить раздел',
      name: 'Название раздела',
      create: 'Создать раздел',
      helper:
        'Соберите агентов под заголовком, например «Клиенты». После создания используйте меню агента, чтобы переместить его сюда.'
    }
  },
  ar: {
    ...SHARED_EN,
    addSection: 'إضافة قسم',
    importAgent: 'استيراد وكيل من ملف…',
    createAgent: 'إنشاء وكيل',
    sectionDialog: {
      title: 'إضافة قسم',
      name: 'اسم القسم',
      create: 'إنشاء قسم',
      helper: 'نظّم الوكلاء تحت عنوان مثل العملاء. بعد إنشائه، استخدم قائمة الوكيل لنقله إلى هنا.'
    }
  }
}

export const agentDirectoryCopy = redesignCopy('agentDirectory', COPY)

export function useAgentDirectoryCopy() {
  const { locale } = useI18n()

  return agentDirectoryCopy(locale)
}
