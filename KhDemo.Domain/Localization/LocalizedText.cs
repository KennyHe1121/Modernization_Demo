namespace KhDemo.Domain.Localization
{
    public sealed class LocalizedText
    {
        private LocalizedText()
        {
        }

        public LocalizedText(string key, string culture, string value)
        {
            Key = key;
            Culture = culture;
            Value = value;
        }

        public int Id { get; private set; }

        public string Key { get; private set; } = string.Empty;

        public string Culture { get; private set; } = string.Empty;

        public string Value { get; private set; } = string.Empty;
    }
}