const { widget } = figma;
const { useSyncedState, AutoLayout, Input, Text } = widget;

function Widget() {
  const [inputText, setInputText] = useSyncedState('inputText', '');
  const [isSearching, setIsSearching] = useSyncedState('isSearching', false);
  const widgetID = figma.widget.useWidgetNodeId()

  // 按钮在输入框有内容且未在搜索时可用
  //MAKR: 不支持 enter 直接搜索，所以暂时始终启用了
  const isButtonEnabled = true//inputText.trim() !== '' && !isSearching;

  // 定义搜索处理函数
  async function handleSearch() {
    // setIsSearching(true); // 禁用按钮，文字变为 "Searching"

    if (inputText.trim() == "") {
      figma.notify("Please input something to search.")
      return
    }

    await searchCompDesc(inputText);

    // setIsSearching(false); // 重新启用按钮，文字变回 "Search"
  }

  // 模拟耗时的搜索函数
  async function searchCompDesc(text: string) {
    figma.skipInvisibleInstanceChildren = true;
    await figma.loadAllPagesAsync()
    const widgetNode = await figma.getNodeByIdAsync(widgetID) as WidgetNode
    // const widgetNode = figma.currentPage.findOne(n=>n.type == "WIDGET" && n.id == widgetID) as WidgetNode
    const searchContainer = widgetNode?.parent//figma.currentPage.findChild(n=>n.name == "Icon" && n.type == "SECTION") as SectionNode
    if (
      searchContainer?.type != "SECTION" &&
      searchContainer?.type != "FRAME" &&
      searchContainer?.type != "GROUP" &&
      searchContainer?.type != "PAGE"
    ) {
      figma.notify("Unsupport search container")
      return
    }
    const allComponents = searchContainer.findAll(n => n.type == "COMPONENT" && n.parent?.type != "COMPONENT_SET") as ComponentNode[]
    const allComponentSets = searchContainer.findAll(n => n.type == "COMPONENT_SET") as ComponentSetNode[]
    const resultComponents = allComponents.filter(n => {
      return n.description.toLowerCase().includes(text.toLowerCase()) ||
        n.name.toLowerCase().includes(text.toLowerCase())
    })
    const resultComponentSets = allComponentSets.filter(n => {
      return n.description.toLowerCase().includes(text.toLowerCase()) ||
        n.name.toLowerCase().includes(text.toLowerCase())
    })
    const resultSelections = [...resultComponents, ...resultComponentSets] as SceneNode[]
    figma.currentPage.selection = resultSelections
    figma.viewport.scrollAndZoomIntoView(resultSelections)

    if (resultSelections.length > 0) {
      figma.notify(resultSelections.length + " component" + (resultSelections.length > 1 ? "s" : "") + " found, already selected.")
    } else {
      figma.notify("No components found.")
    }
    return
  }

  return (
    <AutoLayout
      spacing={8}
      padding={{ left: 12, right: 4, top: 4, bottom: 4 }}
      cornerRadius={3}
      fill={'#FFFFFF'}
      stroke={'#D3D2D2'}
      strokeWidth={1.5}
      direction="horizontal"
      verticalAlignItems="center"
    >
      <Input
        value={inputText}
        placeholder="Search description"
        fill={'#131319'}
        fontSize={14}
        lineHeight={16}
        fontWeight={500}
        inputBehavior="truncate"
        onTextEditEnd={(e) => setInputText(e.characters)}
        width={200}
      />

      <AutoLayout
        padding={{ vertical: 6, horizontal: 10 }}
        fill={isButtonEnabled ? '#7760EB' : '#F3F3F3'} // 按钮颜色
        cornerRadius={3}
        onClick={isButtonEnabled ? handleSearch : undefined} // 点击事件
        hoverStyle={{
          fill: isButtonEnabled ? '#7760EB' : '#F3F3F3', // 悬停时的颜色
        }}
      >
        <Text
          fill={isButtonEnabled ? '#FFFFFF' : '#959593'} // 按钮颜色
          fontSize={13}
          lineHeight={16}
          fontWeight={600}
        >
          {isSearching ? 'Searching' : 'Search'}
        </Text>
      </AutoLayout>
    </AutoLayout>
  );
}

widget.register(Widget);