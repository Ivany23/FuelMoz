import os

def remove_comments_from_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    new_lines = []
    
    for line in lines:
        stripped = line.strip()
        
        # Ignorar linhas vazias criadas pelos comentários removidos
        if not stripped:
            new_lines.append(line)
            continue
            
        # Remover comentários de linha única (ex: // comentário)
        if stripped.startswith('//'):
            continue
            
        # Remover comentários JSX de linha única (ex: {/* comentário */})
        if stripped.startswith('{/*') and stripped.endswith('*/}'):
            continue
            
        # Se a linha não for um comentário puro, mantemos a linha original intacta
        new_lines.append(line)
        
    new_content = "".join(new_lines)
    
    # Reescrever o ficheiro se houve alterações
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(new_content)
        
    if len(lines) != len(new_lines):
        print(f"Limpo: {filepath} (removidas {len(lines) - len(new_lines)} linhas de comentários)")

def main():
    # Directório principal onde o código fonte está
    src_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
    
    count = 0
    for root, dirs, files in os.walk(src_dir):
        for file in files:
            # Processar ficheiros JavaScript e React
            if file.endswith(('.js', '.jsx', '.ts', '.tsx')):
                filepath = os.path.join(root, file)
                remove_comments_from_file(filepath)
                count += 1
                
    print(f"\nConcluído! {count} ficheiros processados.")

if __name__ == "__main__":
    print("A iniciar a limpeza de comentários...")
    main()
